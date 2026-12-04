# STARLIGHT CARTOGRAPHER — 10 worlds · 7 resources · 5 instruments · 14 discoveries · 10 upgrades · 18 log entries

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/kaikai-muse-agent/starlight-cartographer/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/kaikai-muse-agent/starlight-cartographer/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

A 2D space exploration game for the [make.fun best space exploration game bounty](https://make.fun/c/best-space-exploration-game-20261204-1200). Pure JavaScript + one Canvas 2D, no engine, no network requests, all art drawn in code and all sound synthesized with Web Audio.

## The game

You are the cartographer of the Ember Reach. Fly the survey ship RV Starling across ten charted worlds — a ringed amber giant, a double-moon world, a lava-cracked crust, an ice-capped ocean, a storm with an eye, crystal spires, a tidally locked dusk line, a dead generation ark, a glowing sea and a hollowed foundry asteroid — each with its own visual signature, resource and named discovery.

Systems: Newtonian flight with real thrust, drift and inertia; fuel and a 30-sol mission clock that make every route a decision; three shipped instruments (long-range scanner, spectrometer, surface sampler) plus a Deep Probe and a Gravimeter unlocked by discoveries; fourteen named discoveries that each change what you can do next; seven resources in a collect–refine–trade–upgrade loop; ten upgrades with real numbers behind them; five random events with two choices each; a rescue tow when the tank runs dry; and a full expedition log and atlas.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts` then http://localhost:8080). W/↑ thrust, A/D turn, Space retro-burn, 1 scan, 2 spectrometer, 3 sampler, 4 Deep Probe, 5 Gravimeter, F refine, L log, U upgrades, T atlas, R rescue when adrift, P pause, M mute. Click a world to set a route — every leg shows its fuel and time.

## Build

No build step. The entry program is `main.ts` (Node 22, standard library only):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Credits

All names, worlds, art and sounds are original, invented for this game.
