// Ember Reach — the tuning numbers, the worlds and the palette, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer draws it as-is and the
// page scales the canvas to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const SHIP = {
  radius: 12,
  /** Acceleration while thrusting, pixels per second squared. */
  thrust: 200,
  /** Velocity kept each second without thrust (drag). */
  drag: 0.6,
  maxSpeed: 160,
  /** Fuel burned per second of thrust. */
  fuelDrain: 8,
  /** Fuel a scan costs. */
  scanCost: 2,
};

export const FUEL_MAX = 100;
export const HULL_MAX = 100;
/** How close a world must be to be scanned. */
export const SCAN_RANGE = 150;
/** How close a body must be to dock with it. */
export const DOCK_RANGE = 26;
/** Hull lost to one asteroid strike. */
export const HIT_DAMAGE = 18;
/** Seconds of grace after a strike. */
export const INVULNERABLE = 1.5;
/** How many rocks drift the chart. */
export const ASTEROIDS = 16;

/** The six worlds of the Ember Reach, in chart order. Positions are seeded at run time. */
export const PLANETS = [
  { name: 'Vell', color: '#c96a4a', dark: '#7a3a26', resource: 'Ferric ore', ore: 30, depot: false, ring: false,
    note: 'Rust-red dunes under a thin sky. The ore here is almost pure iron.' },
  { name: 'Thessaly', color: '#5fb8a6', dark: '#2f6b60', resource: 'Ice crystals', ore: 30, depot: false, ring: false,
    note: 'A frozen ocean world. Its ice burns clean in the refinery.' },
  { name: 'Korvan', color: '#e0a83c', dark: '#8a6420', resource: 'Helium-3', ore: 40, depot: true, ring: true,
    note: 'A banded giant with a fuel depot in high orbit. Its rings are full of ice.' },
  { name: 'Nyx', color: '#9a7fd0', dark: '#57418a', resource: 'Ancient alloy', ore: 40, depot: false, ring: false,
    note: 'A violet world littered with wreckage older than the station.' },
  { name: 'Sable', color: '#8ba888', dark: '#4d6b4a', resource: 'Spore samples', ore: 30, depot: false, ring: false,
    note: 'Green-grey marshes. The spores glow faintly at night.' },
  { name: 'Ilyra', color: '#5f9dd8', dark: '#2f5b8a', resource: 'Titanium', ore: 40, depot: true, ring: false,
    note: 'A blue ocean world with a depot on its single grey moon.' },
];

export const STATION = { name: 'Ember Station', color: '#e8d27a' };

export const PALETTE = {
  backdrop: '#05070f',
  panel: 'rgba(10, 16, 32, 0.82)',
  panelEdge: '#2a3a5f',
  text: '#e8ecf4',
  muted: '#93a0b8',
  fuel: '#4fc3f7',
  hull: '#7ee081',
  warn: '#ffb454',
  danger: '#ff6b5e',
  ore: '#f2c94c',
  scan: '#8ef0d2',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'ember-reach.best';
