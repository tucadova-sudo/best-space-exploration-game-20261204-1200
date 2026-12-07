// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (head for the nearest uncharted world, scan in range, dock to load it, refuel at the
// station when low), so the frame is what a real game looks like and the same seed
// always gives the same frame.
import { SCAN_RANGE, STEP } from './config.js';
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 18;
const END_LIMIT_SECONDS = 300;
/** The speed the autopilot aims for, far from its target. */
const CRUISE = 110;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Where the autopilot is headed: the nearest refuel point when low on fuel or hull,
 *  else the nearest uncharted world, else the station to bring the survey home. */
function pickTarget(state) {
  const ship = state.ship;
  if (ship.fuel < 30 || ship.hull < 45) {
    const refuels = [state.station, ...state.planets.filter((planet) => planet.depot)];
    let best = refuels[0];
    let bestDistance = Infinity;
    for (const body of refuels) {
      const distance = Math.hypot(body.x - ship.x, body.y - ship.y);
      if (distance < bestDistance) { bestDistance = distance; best = body; }
    }
    return { kind: best === state.station ? 'station' : 'planet', body: best };
  }
  let best = null;
  let bestDistance = Infinity;
  for (const planet of state.planets) {
    if (planet.charted) continue;
    const distance = Math.hypot(planet.x - ship.x, planet.y - ship.y);
    if (distance < bestDistance) { bestDistance = distance; best = planet; }
  }
  if (best !== null) return { kind: 'planet', body: best };
  return { kind: 'station', body: state.station };
}

/** The thrust and actions that steer the ship at its target this step. */
function autopilot(state) {
  const ship = state.ship;
  const target = pickTarget(state);
  const dx = target.body.x - ship.x;
  const dy = target.body.y - ship.y;
  const distance = Math.hypot(dx, dy) || 1;
  const surface = distance - target.body.r;
  const desiredSpeed = distance > 200 ? CRUISE : Math.max(50, distance * 0.9);
  const desiredVx = (dx / distance) * desiredSpeed;
  const desiredVy = (dy / distance) * desiredSpeed;
  const tx = clamp((desiredVx - ship.vx) / 90, -1, 1);
  const ty = clamp((desiredVy - ship.vy) / 90, -1, 1);
  let actions = 0;
  if (target.kind === 'planet') {
    if (surface < 30) actions |= 4;
    else if (surface < SCAN_RANGE - 10 && !target.body.charted) actions |= 2;
  } else if (surface < 30) {
    actions |= 4;
  }
  return { tx, ty, actions };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, 0, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    const drive = autopilot(world.state);
    const events = world.step(STEP, drive.tx, drive.ty, drive.actions, false);
    if (events & EVENT_OVER || events & EVENT_WIN) break;
  }
  const state = world.state;
  if (state.status === 'won') return { screen: SCREEN_WIN, best: state.score };
  if (state.status === 'lost') return { screen: SCREEN_OVER, best: state.score };
  return { screen: SCREEN_PLAY, best: state.score };
}
