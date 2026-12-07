[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/tucadova-sudo/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/tucadova-sudo/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Ember Reach

A 2D space exploration game. You fly the survey ship *Kestrel* across the Ember Reach,
a chart of six uncharted worlds, and bring the survey home.

- **Fly** with WASD or the arrow keys. Thrust has inertia and drift, and it burns fuel.
- **Scan** with Q (or click): a world in range is charted, its resource revealed, and the
  find is written to the ship's log.
- **Dock** with E (or click): load a world's cargo, top up at a depot world, or refuel and
  repair at Ember Station.
- **Win** by charting all six worlds and docking at Ember Station. **Lose** by running out
  of fuel adrift, or by letting the asteroids take the hull to zero.

Fuel and time make every route a decision: the far worlds pay more, the depot worlds
refuel you, and the rocks between them do not care about your schedule.

## Layout

- `game/index.html` — the page, one canvas and a status line.
- `game/src/config.js` — every tuning number, the six worlds and the palette.
- `game/src/random.js` — the seeded random generator.
- `game/src/world.js` — the rules: the ship, the worlds, scanning, docking, fuel, hull.
- `game/src/render.js` — everything the player sees.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/audio.js` — synthesised bleeps; no audio files.
- `game/src/shots.js` — the staged screenshot scenes and their autopilot.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and
  writes `dossier.json`.
- `serve.ts` — a tiny static server for local play: `node serve.ts`, then open
  http://localhost:8080.

## Screenshots

`shots.json` lists the three shots; each stages a real game from seed 1:

- `1-start.jpg` — the title over the chart, the Kestrel at Ember Station.
- `2-play.jpg` — mid-survey, scanning a world with the log filling up.
- `3-end.jpg` — the survey complete, the Kestrel home.

## License

MIT. See LICENSE.
