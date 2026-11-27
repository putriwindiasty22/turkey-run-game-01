# Turkey Run!

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/putriwindiasty22/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/putriwindiasty22/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, and you are the dinner. **Turkey Run!** is a side-scrolling farmyard escape: a turkey sprints away from the farmer — carving knife in hand — jumps the red-hot oven, dodges knives dropping from the sky, grabs corn for points, and races 2400 metres to the forest gate. Reach the gate and you escape. Stall, and the farmer catches up.

## How to play

- **Space / click / tap** — jump and flap (one extra flap in mid-air)
- **Arrow keys / WASD** — pace the run: left to slow down, right to speed up
- **M** — mute the synthesized sounds
- Jump the oven, time the falling knives (watch for the red `!` and the shadow), collect corn arcs for +25 points each, and keep the farmer behind you. Every stumble costs a life and lets him close in — three lives, then dinner is served.
- The run gets harder as you cross three stages: the farmyard, the kitchen yard, and the forest edge. Escaping pays a +500 bonus on top of your distance and corn score — so a clean, fast run beats a slow, nibbling one.

## How to run it

No build step, no network, no dependencies. Serve the `game/` folder with any static server:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static file server. The game is plain canvas 2D with ES modules under `game/src/` — config, world rules, rendering, input, sound, and deterministic screenshot scenes in one file each.

## Screenshots

The three screenshots in `screenshots/` are real renders of this game, taken with `?shot=start|play|end&seed=1` — the same seed always rebuilds the same frame, because each scene steps the real game rules forward with a simple autopilot.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

Built for the make.fun bounty **turkey-run-game-01**. Play it on make.fun: https://make.fun/bounty/turkey-run-game-01?ref=j9d1a2d9
