# Scrapyard Skyline — a physics sandbox game

[![make.fun](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Herman-234/scrapyard-skyline-physics/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Herman-234/scrapyard-skyline-physics/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

Build towers, bridges and cars from scrap in a junkyard physics sandbox — then quake them, bomb them, and watch the weak joints snap. Made for the [make.fun bounty "Make the best physics sandbox game"](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300).

## How to play

Open `game/index.html` in a desktop browser. Pick a part from the toolbar, click the yard to build it. Drag parts to move them, erase to remove them.

- **18 buildable parts** — steel beams, girders, planks, wheels, motor wheels, springs, ropes, anchors, balloons, rockets, crates, barrels, ramps, hinges, pistons, magnets and flags
- **6 engineers** with their own stories — Mira 'Solder', Budi Rongsok, Sari Kren, Agus 'Tahan', Dewi Las and Joko 'Angin'
- **12 collapse trials** — bridge the red pit, survive a quake, survive a bomb blast, lift a crate with balloons, reach 12 floors
- **20 feats** to unlock, from First Rivet to Skyline Legend
- Tools: **CAR** spawns a drivable vehicle, **TOWER** raises an 8-floor tower, **BRIDGE** spans the pit, **QUAKE** and **BOMB** stress-test your structure, **WIND** and zero-gravity (G key) change the physics

## Run it

```sh
node main.ts   # writes game/, screenshots/ and dossier.json to /output
```

No build step, no network requests — the game is static files under `game/`.
