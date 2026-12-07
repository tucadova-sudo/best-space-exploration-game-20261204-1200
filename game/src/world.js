// The game's rules and state, with no drawing and no browser in it: the ship, the six
// worlds, the station, the drifting rocks, scanning, docking, fuel, hull and the log.
// step() advances one fixed step and returns what happened as bit flags, so the caller
// can react (sound, announcements) without the world knowing about screens or sound.
import {
  ASTEROIDS, DOCK_RANGE, FIELD, FUEL_MAX, HIT_DAMAGE, HULL_MAX, INVULNERABLE,
  PLANETS, SCAN_RANGE, SHIP, STATION,
} from './config.js';

export const EVENT_SCAN = 1;
export const EVENT_DOCK = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_WIN = 16;

/** Where the six worlds sit, before the seeded jitter spreads them out. */
const ANCHORS = [
  { x: 350, y: 165 }, { x: 660, y: 135 }, { x: 990, y: 175 },
  { x: 320, y: 495 }, { x: 660, y: 565 }, { x: 1010, y: 530 },
];

const NEBULA_COLORS = ['#1d2b52', '#3a1f4d', '#123f3a', '#4d2a1f'];

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function createWorld(random) {
  const stars = [];
  for (let index = 0; index < 220; index += 1) {
    stars.push({
      x: random() * FIELD.width, y: random() * FIELD.height,
      r: 0.5 + random() * 1.4, twinkle: random() * Math.PI * 2,
    });
  }
  const nebulae = [];
  for (let index = 0; index < 5; index += 1) {
    nebulae.push({
      x: random() * FIELD.width, y: random() * FIELD.height,
      r: 140 + random() * 160, color: NEBULA_COLORS[index % NEBULA_COLORS.length],
    });
  }

  const planets = PLANETS.map((definition, index) => {
    const anchor = ANCHORS[index];
    const craters = [];
    for (let c = 0; c < 5; c += 1) {
      craters.push({ dx: (random() - 0.5) * 1.2, dy: (random() - 0.5) * 1.2, r: 0.08 + random() * 0.12 });
    }
    return {
      ...definition,
      x: anchor.x + (random() - 0.5) * 120,
      y: anchor.y + (random() - 0.5) * 90,
      r: 26 + random() * 18,
      charted: false, harvested: false, craters,
    };
  });

  const station = { ...STATION, x: 110, y: 360, r: 30 };

  const asteroids = [];
  for (let index = 0; index < ASTEROIDS; index += 1) {
    const verts = [];
    const count = 7;
    for (let v = 0; v < count; v += 1) verts.push(0.7 + random() * 0.6);
    asteroids.push({
      x: 160 + random() * (FIELD.width - 320), y: 60 + random() * (FIELD.height - 120),
      vx: (random() - 0.5) * 36, vy: (random() - 0.5) * 36,
      r: 8 + random() * 10, rot: random() * Math.PI * 2, vr: (random() - 0.5) * 0.8, verts,
      home: null,
    });
  }
  for (const rock of asteroids) rock.home = { x: rock.x, y: rock.y, vx: rock.vx, vy: rock.vy };

  const ship = { x: station.x + 52, y: station.y, vx: 0, vy: 0, angle: 0, fuel: FUEL_MAX, hull: HULL_MAX, invulnerable: 0 };

  const state = {
    ship, planets, station, asteroids, stars, nebulae,
    log: [], ore: 0, charted: 0, score: 0, elapsed: 0,
    status: 'playing', reason: '', scanFlash: null, thrusting: false,
  };

  function logLine(line) {
    state.log.push(line);
    if (state.log.length > 40) state.log.shift();
  }

  function reset() {
    ship.x = station.x + 52;
    ship.y = station.y;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = 0;
    ship.fuel = FUEL_MAX;
    ship.hull = HULL_MAX;
    ship.invulnerable = 0;
    state.ore = 0;
    state.charted = 0;
    state.score = 0;
    state.elapsed = 0;
    state.status = 'playing';
    state.reason = '';
    state.scanFlash = null;
    state.thrusting = false;
    state.log.length = 0;
    for (const planet of planets) {
      planet.charted = false;
      planet.harvested = false;
    }
    for (const rock of asteroids) {
      rock.x = rock.home.x;
      rock.y = rock.home.y;
      rock.vx = rock.home.vx;
      rock.vy = rock.home.vy;
    }
    logLine('Ember Reach survey — six worlds to chart, then bring the survey home.');
    logLine('WASD or arrows fly the ship. Q scans a world in range. E docks.');
    logLine('Fuel burns on thrust. Dock at Ember Station or a depot world to refuel.');
  }

  function nearestBody(x, y, maxDistance) {
    let best = null;
    let bestDistance = maxDistance;
    for (const planet of planets) {
      const d = distance({ x, y }, planet) - planet.r;
      if (d < bestDistance) { bestDistance = d; best = { kind: 'planet', body: planet }; }
    }
    const stationDistance = distance({ x, y }, station) - station.r;
    if (stationDistance < bestDistance) { bestDistance = stationDistance; best = { kind: 'station', body: station }; }
    return best;
  }

  function tryDock() {
    const found = nearestBody(ship.x, ship.y, DOCK_RANGE);
    if (found === null) return 0;
    if (found.kind === 'station') {
      ship.fuel = FUEL_MAX;
      ship.hull = HULL_MAX;
      logLine('Docked at Ember Station — tanks full, hull patched.');
      if (state.charted === PLANETS.length) {
        state.status = 'won';
        state.score += Math.round(ship.fuel * 5 + Math.max(0, 600 - state.elapsed) * 2);
        return EVENT_DOCK | EVENT_WIN;
      }
      return EVENT_DOCK;
    }
    const planet = found.body;
    if (!planet.harvested) {
      planet.harvested = true;
      state.ore += planet.ore;
      state.score += 60;
      logLine(`Docked at ${planet.name} — loaded ${planet.ore}t ${planet.resource}.`);
    } else {
      logLine(`${planet.name} already surveyed — nothing left to load.`);
    }
    if (planet.depot) {
      ship.fuel = FUEL_MAX;
      logLine(`Topped up the tanks at the ${planet.name} depot.`);
    }
    return EVENT_DOCK;
  }

  function tryScan(explicit) {
    let best = null;
    let bestDistance = SCAN_RANGE;
    for (const planet of planets) {
      if (planet.charted) continue;
      const d = distance(ship, planet) - planet.r;
      if (d < bestDistance) { bestDistance = d; best = planet; }
    }
    if (best === null) {
      if (explicit) logLine('No uncharted world in scan range.');
      return 0;
    }
    best.charted = true;
    state.charted += 1;
    state.score += 100;
    ship.fuel = Math.max(0, ship.fuel - SHIP.scanCost);
    state.scanFlash = { x: best.x, y: best.y, r: best.r, t: 1 };
    logLine(`Charted ${best.name} — ${best.resource} detected. ${best.note}`);
    return EVENT_SCAN;
  }

  /**
   * One fixed step. `tx, ty` are the thrust components (-1..1); `actions` are the
   * ACTION_* flags (1 confirm, 2 scan, 4 dock — import them from input.js or pass the
   * numbers). With `harmless` set (the title screen's backdrop) rocks drift and the ship
   * sits still: nothing is scanned, docked, damaged or scored.
   */
  function step(dt, tx, ty, actions, harmless) {
    let events = 0;
    state.elapsed += dt;

    const thrusting = (tx !== 0 || ty !== 0) && ship.fuel > 0 && !harmless;
    state.thrusting = thrusting;
    if (thrusting) {
      const length = Math.hypot(tx, ty);
      ship.vx += (tx / length) * SHIP.thrust * dt;
      ship.vy += (ty / length) * SHIP.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - SHIP.fuelDrain * dt);
    }
    const drag = Math.max(0, 1 - SHIP.drag * dt);
    ship.vx *= drag;
    ship.vy *= drag;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > SHIP.maxSpeed) {
      ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
      ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
    }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    if (ship.x < SHIP.radius) { ship.x = SHIP.radius; ship.vx = Math.abs(ship.vx) * 0.5; }
    if (ship.x > FIELD.width - SHIP.radius) { ship.x = FIELD.width - SHIP.radius; ship.vx = -Math.abs(ship.vx) * 0.5; }
    if (ship.y < SHIP.radius) { ship.y = SHIP.radius; ship.vy = Math.abs(ship.vy) * 0.5; }
    if (ship.y > FIELD.height - SHIP.radius) { ship.y = FIELD.height - SHIP.radius; ship.vy = -Math.abs(ship.vy) * 0.5; }
    if (speed > 25) ship.angle = Math.atan2(ship.vy, ship.vx);

    for (const rock of asteroids) {
      rock.x += rock.vx * dt;
      rock.y += rock.vy * dt;
      rock.rot += rock.vr * dt;
      if (rock.x < -30) rock.x = FIELD.width + 30;
      if (rock.x > FIELD.width + 30) rock.x = -30;
      if (rock.y < -30) rock.y = FIELD.height + 30;
      if (rock.y > FIELD.height + 30) rock.y = -30;
    }

    if (ship.invulnerable > 0) ship.invulnerable = Math.max(0, ship.invulnerable - dt);
    if (state.scanFlash !== null) {
      state.scanFlash.t -= dt * 0.8;
      if (state.scanFlash.t <= 0) state.scanFlash = null;
    }

    if (!harmless && state.status === 'playing') {
      if (ship.invulnerable === 0) {
        for (const rock of asteroids) {
          if (distance(ship, rock) < rock.r + SHIP.radius) {
            ship.hull = Math.max(0, ship.hull - HIT_DAMAGE);
            ship.invulnerable = INVULNERABLE;
            const away = Math.atan2(ship.y - rock.y, ship.x - rock.x);
            ship.vx += Math.cos(away) * 140;
            ship.vy += Math.sin(away) * 140;
            logLine('Asteroid strike — hull down.');
            events |= EVENT_HIT;
            if (ship.hull === 0) {
              state.status = 'lost';
              state.reason = 'hull';
              events |= EVENT_OVER;
            }
            break;
          }
        }
      }

      if (state.status === 'playing' && actions !== 0) {
        const clicked = (actions & 4) !== 0 && (actions & 2) !== 0;
        if ((actions & 4) !== 0) events |= tryDock();
        if (state.status === 'playing' && (actions & 2) !== 0 && (events & EVENT_DOCK) === 0) {
          events |= tryScan(!clicked);
        }
      }

      if (state.status === 'playing' && ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 5) {
        state.status = 'lost';
        state.reason = 'adrift';
        logLine('Out of fuel, adrift in the dark.');
        events |= EVENT_OVER;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
