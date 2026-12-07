// Everything the player sees: the starfield, the worlds, the ship, the instruments and
// the screens. It reads the world's state and draws it; it changes nothing.
import { FIELD, FUEL_MAX, HULL_MAX, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_WIN = 4;

function roundedPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx, x, y, w, h, fraction, color, label, text) {
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  roundedPath(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  roundedPath(ctx, x, y, Math.max(0, w * Math.min(1, Math.max(0, fraction))), h, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y - 9);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w, y - 9);
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function drawBackground(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, '#0a1030');
    gradient.addColorStop(0.55, '#070b1a');
    gradient.addColorStop(1, '#05070f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const nebula of state.nebulae) {
      const glow = ctx.createRadialGradient(nebula.x, nebula.y, 0, nebula.x, nebula.y, nebula.r);
      glow.addColorStop(0, nebula.color);
      glow.addColorStop(1, 'rgba(5,7,15,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(nebula.x - nebula.r, nebula.y - nebula.r, nebula.r * 2, nebula.r * 2);
    }
    for (const star of state.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(state.elapsed * 1.6 + star.twinkle);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = '#dfe6f2';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlanet(planet) {
    const glow = ctx.createRadialGradient(
      planet.x - planet.r * 0.3, planet.y - planet.r * 0.35, planet.r * 0.1,
      planet.x, planet.y, planet.r,
    );
    glow.addColorStop(0, planet.color);
    glow.addColorStop(1, planet.dark);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (const crater of planet.craters) {
      ctx.beginPath();
      ctx.arc(planet.x + crater.dx * planet.r, planet.y + crater.dy * planet.r, crater.r * planet.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (planet.ring) {
      ctx.strokeStyle = 'rgba(232, 210, 122, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(planet.x, planet.y, planet.r * 1.7, planet.r * 0.42, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.font = `700 14px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(planet.name.toUpperCase(), planet.x, planet.y - planet.r - 8);
    ctx.font = `12px ${FONT}`;
    if (planet.charted) {
      ctx.fillStyle = PALETTE.ore;
      ctx.fillText(`✓ ${planet.resource}`, planet.x, planet.y + planet.r + 18);
    } else {
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('UNEXPLORED', planet.x, planet.y + planet.r + 18);
    }
    if (planet.depot) {
      ctx.fillStyle = PALETTE.scan;
      ctx.fillText('◆ DEPOT', planet.x, planet.y + planet.r + 34);
    }
  }

  function drawStation(state) {
    const station = state.station;
    const blink = 0.5 + 0.5 * Math.sin(state.elapsed * 3);
    ctx.fillStyle = '#3a4358';
    ctx.fillRect(station.x - 34, station.y - 6, 68, 12);
    ctx.fillStyle = '#c8cfdd';
    ctx.beginPath();
    ctx.arc(station.x, station.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a3145';
    ctx.beginPath();
    ctx.arc(station.x, station.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8cfdd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(station.x, station.y - 16);
    ctx.lineTo(station.x, station.y - 30);
    ctx.stroke();
    ctx.globalAlpha = 0.4 + 0.6 * blink;
    ctx.fillStyle = '#ff5e4d';
    ctx.beginPath();
    ctx.arc(station.x, station.y - 31, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('EMBER STATION', station.x, station.y - 40);
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('dock to refuel + repair', station.x, station.y + station.r + 16);
  }

  function drawAsteroid(rock) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.rot);
    ctx.beginPath();
    for (let index = 0; index < rock.verts.length; index += 1) {
      const angle = (index / rock.verts.length) * Math.PI * 2;
      const radius = rock.r * rock.verts[index];
      if (index === 0) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fillStyle = '#6b6f7a';
    ctx.fill();
    ctx.strokeStyle = '#3a3f4a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawShip(state) {
    const ship = state.ship;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    if (state.thrusting) {
      const flicker = 14 + Math.sin(state.elapsed * 40) * 5;
      const flame = ctx.createLinearGradient(-10, 0, -10 - flicker, 0);
      flame.addColorStop(0, '#ffd76a');
      flame.addColorStop(1, 'rgba(255, 94, 60, 0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-10 - flicker, 0);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = ship.invulnerable > 0 && Math.floor(state.elapsed * 12) % 2 === 0 ? '#8fa3c8' : '#dfe6f2';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, -9);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-10, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb454';
    ctx.beginPath();
    ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawScanFlash(state) {
    const flash = state.scanFlash;
    if (flash === null) return;
    ctx.strokeStyle = `rgba(142, 240, 210, ${flash.t})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, flash.r + (1 - flash.t) * 90, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, flash.r + (1 - flash.t) * 55, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawHud(state) {
    const ship = state.ship;
    ctx.fillStyle = PALETTE.panel;
    roundedPath(ctx, 12, 12, 300, 86, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    const fuelColor = ship.fuel > 50 ? PALETTE.fuel : ship.fuel > 25 ? PALETTE.warn : PALETTE.danger;
    bar(ctx, 28, 36, 180, 10, ship.fuel / FUEL_MAX, fuelColor, 'FUEL', `${Math.ceil(ship.fuel)}`);
    const hullColor = ship.hull > 50 ? PALETTE.hull : ship.hull > 25 ? PALETTE.warn : PALETTE.danger;
    bar(ctx, 28, 62, 180, 10, ship.hull / HULL_MAX, hullColor, 'HULL', `${Math.ceil(ship.hull)}`);
    ctx.fillStyle = PALETTE.ore;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⬢ ORE ${state.ore}t`, 228, 41);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`CHARTED ${state.charted}/6`, 228, 67);

    const minutes = Math.floor(state.elapsed / 60);
    const seconds = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
    ctx.fillStyle = PALETTE.panel;
    roundedPath(ctx, FIELD.width - 252, 12, 240, 52, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, FIELD.width - 238, 32);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`TIME ${minutes}:${seconds}`, FIELD.width - 238, 52);

    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 14px ${FONT}`;
    ctx.textAlign = 'center';
    const objective = state.charted < 6
      ? `Chart the six worlds — ${state.charted}/6 — then dock at Ember Station`
      : 'Survey complete — dock at Ember Station to bring it home';
    ctx.fillText(objective, FIELD.width / 2, 30);

    const lines = state.log.slice(-5);
    ctx.fillStyle = PALETTE.panel;
    roundedPath(ctx, 12, FIELD.height - 32 - lines.length * 20 - 8, 520, lines.length * 20 + 16, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    lines.forEach((line, index) => {
      ctx.fillStyle = index === lines.length - 1 ? PALETTE.text : PALETTE.muted;
      ctx.font = index === lines.length - 1 ? `600 13px ${FONT}` : `13px ${FONT}`;
      ctx.fillText(line, 24, FIELD.height - 32 - (lines.length - 1 - index) * 20);
    });

    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('WASD / arrows fly · Q scan · E dock · P pause', FIELD.width - 14, FIELD.height - 14);
  }

  function drawOverlay(title, lines, accent) {
    ctx.fillStyle = 'rgba(5, 7, 15, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // A panel behind the text, so a planet's label never strikes through a line.
    const panelTop = 168;
    const panelBottom = 292 + (lines.length - 1) * 30 + 24;
    ctx.fillStyle = PALETTE.panel;
    roundedPath(ctx, 210, panelTop, 860, panelBottom - panelTop, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.font = `800 52px ${FONT}`;
    ctx.fillText(title, FIELD.width / 2, 218);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${FONT}`;
    lines.forEach((line, index) => {
      ctx.fillText(line, FIELD.width / 2, 292 + index * 30);
    });
  }

  function draw(state, screen, best) {
    drawBackground(state);
    for (const planet of state.planets) drawPlanet(planet);
    drawStation(state);
    for (const rock of state.asteroids) drawAsteroid(rock);
    drawScanFlash(state);
    drawShip(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state);
    if (screen === SCREEN_TITLE) {
      drawOverlay('EMBER REACH', [
        'A survey of six uncharted worlds.',
        'Fly the Kestrel. Scan every world, load its cargo,',
        'and bring the survey home to Ember Station.',
        '',
        'WASD / arrows — thrust    Q — scan    E — dock    P — pause',
        'Fuel burns on thrust. Rocks hurt. Depots refuel.',
        '',
        best > 0 ? `Best survey: ${best}` : 'No survey flown yet.',
        '',
        'Press Space or click to launch.',
      ], '#ffb454');
    } else if (screen === SCREEN_PAUSED) {
      drawOverlay('PAUSED', ['Press P or Space to keep flying.'], PALETTE.text);
    } else if (screen === SCREEN_OVER) {
      const title = state.reason === 'adrift' ? 'OUT OF FUEL — ADRIFT' : 'THE KESTREL IS WRECKED';
      drawOverlay(title, [
        `Score ${state.score} · Ore ${state.ore}t · Charted ${state.charted}/6`,
        best > 0 ? `Best survey: ${best}` : '',
        '',
        'Press Space or click to fly again.',
      ], PALETTE.danger);
    } else if (screen === SCREEN_WIN) {
      const minutes = Math.floor(state.elapsed / 60);
      const seconds = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
      drawOverlay('SURVEY COMPLETE', [
        `All six worlds charted. The Kestrel is home.`,
        `Score ${state.score} · Ore ${state.ore}t · Time ${minutes}:${seconds}`,
        best > 0 ? `Best survey: ${best}` : '',
        '',
        'Press Space or click to fly again.',
      ], PALETTE.scan);
    }
  }

  return { draw };
}
