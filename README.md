# Lanternmere Atlas — The Sunken Bell Route

An original open-world browser game. One valley, eight districts — harbor,
market town, pine forest, orchard, marsh, desert mesa, snow heights and a
lantern-lit lake — crossed on foot or by brass rover.

## The task

Fifty years ago the great bell of Lanternmere sank into the lake and broke
into five shards. Recover them from Pinehollow Heart, Widow Hart's
Windmill, the Starfall Observatory, Ember Mesa Arch and Saltbell
Lighthouse, then ring the Sunken Bell whole again. A dotted pink route
always points at your current objective; the parchment atlas (M) shows
every district, road and landmark exactly as the world draws them.

## How to play

- **WASD / arrows** walk · **Shift** sprint (stamina) · **mouse click / Space / F** lantern swing
- **E** talk with villagers / ride or leave a brass rover
- **W/S + A/D** drive and steer the rover · **Shift** boost
- **M** full atlas map · **Q** toggle route ribbon · **R** rest at a shrine (heal + dawn)
- Discover all 10 landmarks, mind the moss and frost slimes, watch the day turn

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

or open `game/index.html` through any static HTTP server.

## Layout

- `game/src/worldData.js` — geography: districts, roads, landmarks, villagers, shards
- `game/src/terrainArt.js` — ground, lake, roads, props, buildings, landmark art
- `game/src/characterRig.js` — hero, villagers, slimes, brass rovers
- `game/src/questRoute.js` — the five-shard quest chain and route ribbon
- `game/src/minimapHud.js` — corner minimap and full parchment atlas
- `game/src/main.js` — game loop, input, driving, combat, dialogue, day cycle
- `main.ts` — hand-in program: copies `game/` + `screenshots/` and writes `dossier.json`
