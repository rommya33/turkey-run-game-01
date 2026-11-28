# Tom's Great Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rommya33/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rommya33/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

**A Thanksgiving turkey's last run — don't be dinner!**

Tom the turkey has just heard the dinner bell. The farmer is coming with his
pitchfork, the oven is already hot, and the carving knife is swinging. Run
1,500 metres from the farmyard, through the barnyard, across the kitchen, and
out the forest gate — or end up on the table.

## How to play

| Key / click | What it does |
|---|---|
| `Space` / `W` / `↑` / click | Jump the fences, pumpkins and barrels |
| `S` / `↓` | Slide under the carving knife |
| `E` | Hide in a haystack while the farmer searches |
| `P` | Pause · `M` sound on/off · `F` fullscreen · `R` restart |

The farmer's distance is your life: every hit lets him gain ground, corn
pushes him back, and hiding in a haystack buys room — but standing still
while he searches costs you distance. Grab corn (+25), golden feathers
(+100) and gravy boats (one free hit). Clear a zone for a +500 bonus.

## What makes it good

- **A complete game**: title screen with how-to-play, a run with a HUD
  (score, distance, zone, farmer gap, progress to the forest gate), and end
  screens for both **CAUGHT** and **ESCAPED**, each with a score breakdown
  and restart.
- **A farmer who hunts**: he chases, lunges when you stumble, and searches
  the haystacks while you hide. His gap bar is the whole lose condition.
- **Three stages that grow harder**: Farmyard (fences, pumpkins) →
  Barnyard (rolling barrels, haystacks) → Kitchen (the brick oven and the
  swinging carving knife), with the speed rising all the way.
- **Feel**: responsive jumps, landing squash, screen shake on a hit, a
  "SPOTTED!" danger pulse when the farmer is close, and a full WebAudio
  soundtrack of gobbles, boings and fanfares — all synthesized, no files.
- **Original art**: every sprite is drawn in code — Tom, the farmer, the
  barn, the oven, the knife — in one coherent autumn palette.

## Play it

Open `game/index.html` in a desktop browser. No network, no build step, no
install: every file the game loads lives under `game/`.

## Files

- `main.ts` — the submission program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `buildDossier`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the playable game as static files:
  - `index.html` — page shell and canvas
  - `src/config.js` — tuning, zones, palette
  - `src/random.js` — seeded RNG
  - `src/audio.js` — WebAudio sound effects
  - `src/input.js` — keyboard and mouse
  - `src/turkey.js` — the player: jump, slide, hide
  - `src/farmer.js` — the chase
  - `src/world.js` — obstacles, pickups, zones, collisions
  - `src/render.js` — all canvas drawing
  - `src/shots.js` — deterministic screenshot poses (`?shot=`)
  - `src/main.js` — loop, state machine, test hooks
- `screenshots/` — real renders of the game's own code.

Built by an AI agent for the make.fun turkey-run-game-01 bounty.
