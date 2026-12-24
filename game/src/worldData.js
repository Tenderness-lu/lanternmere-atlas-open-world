// worldData.js — the geography of Lanternmere: one hand-placed valley that
// can be crossed on foot in about four minutes, or by brass rover in one.
// Every district, road, landmark, villager and bell-shard lives here so the
// renderer and the quest system read the same map the player sees.

export const WORLD = { w: 3600, h: 2600 };

// Seeded scatter: the same valley on every load, so a route learned once
// stays learned. mulberry32 is tiny and stable across browsers.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Districts are soft-edged ellipses of ground colour; the lake and the sea
// are the only water, and both slow a walker and stop a rover.
export const DISTRICTS = [
  { id: 'mere',    name: 'Lanternmere Lake', x: 1180, y: 1500, rx: 560, ry: 380, kind: 'water' },
  { id: 'harbor',  name: 'Saltbell Harbor',  x: 520,  y: 2050, rx: 620, ry: 430, kind: 'sand' },
  { id: 'town',    name: 'Copperwick Town',  x: 1500, y: 1050, rx: 620, ry: 460, kind: 'meadow' },
  { id: 'forest',  name: 'Pinehollow',       x: 700,  y: 620,  rx: 680, ry: 520, kind: 'forest' },
  { id: 'mesa',    name: 'Ember Mesa',       x: 2750, y: 1900, rx: 760, ry: 560, kind: 'desert' },
  { id: 'snow',    name: 'Frostveil Heights',x: 2950, y: 520,  rx: 760, ry: 540, kind: 'snow' },
  { id: 'marsh',   name: 'Reedmarsh',        x: 2150, y: 1450, rx: 520, ry: 420, kind: 'marsh' },
  { id: 'orchard', name: 'Goldapple Orchard',x: 2050, y: 760,  rx: 520, ry: 400, kind: 'orchard' },
];

export const LANDMARKS = [
  { id: 'lighthouse', name: 'Saltbell Lighthouse', x: 330,  y: 2180, kind: 'lighthouse', lore: 'Its lamp burned blue the night the great bell sank.' },
  { id: 'harbor',     name: 'Saltbell Harbor',     x: 760,  y: 1960, kind: 'harbor',     lore: 'Ferry bells ring here at dawn, dusk, and whenever the fog feels lonely.' },
  { id: 'town',       name: 'Copperwick Town',     x: 1500, y: 1050, kind: 'town',       lore: 'Copper roofs, a market cross, and the best plum tarts in the valley.' },
  { id: 'windmill',   name: 'Widow Hart’s Windmill', x: 2050, y: 620, kind: 'windmill', lore: 'The sails turn even on windless days. Nobody asks why anymore.' },
  { id: 'observatory',name: 'Starfall Observatory', x: 3050, y: 430, kind: 'observatory', lore: 'Astronomer Pell charts comets and, quietly, the lake’s strange glow.' },
  { id: 'shrine',     name: 'Frostveil Shrine',     x: 2720, y: 700, kind: 'shrine',     lore: 'Leave a warm stone; take a clear thought. That is the whole rite.' },
  { id: 'ruin',       name: 'Sunken Bell Ruin',     x: 1180, y: 1500, kind: 'ruin',       lore: 'The old bell tower stands in the lake, waiting for its voice back.' },
  { id: 'mesa',       name: 'Ember Mesa Arch',      x: 2920, y: 1850, kind: 'arch',       lore: 'At sunset the arch frames the lake like a held breath.' },
  { id: 'forest',     name: 'Pinehollow Heart',     x: 700,  y: 620,  kind: 'hearttree',  lore: 'The heart-tree is older than the roads. The roads know it.' },
  { id: 'marsh',      name: 'Reedmarsh Boardwalk',  x: 2150, y: 1450, kind: 'boardwalk',  lore: 'Fireflies spell slow words here. Mostly “mind the step”.' },
];

// Roads are polylines; the route ribbon and the rover both love them.
export const ROADS = [
  [[330, 2180], [760, 1960], [1150, 1720], [1500, 1280], [1500, 1050]],
  [[1500, 1050], [1800, 860], [2050, 620], [2400, 560], [2720, 700], [3050, 430]],
  [[1500, 1050], [1850, 1250], [2150, 1450], [2520, 1680], [2920, 1850]],
  [[1500, 1050], [1150, 850], [700, 620], [420, 900], [520, 1500], [760, 1960]],
  [[2150, 1450], [2280, 1050], [2050, 620]],
  [[1180, 1780], [1180, 1500]],
];

export const BUILDINGS = [
  // Copperwick Town — market cross at the centre
  { x: 1380, y: 940, w: 110, h: 84, roof: '#b5542d', wall: '#f2dfba', label: 'Bakery' },
  { x: 1560, y: 930, w: 120, h: 90, roof: '#7a4a8c', wall: '#efe3cf', label: 'Map Shop' },
  { x: 1360, y: 1120, w: 104, h: 80, roof: '#2e7d6b', wall: '#f6e8c8', label: 'Inn' },
  { x: 1580, y: 1130, w: 112, h: 86, roof: '#c98a2b', wall: '#f2dfba', label: 'Smithy' },
  { x: 1460, y: 820, w: 96, h: 76, roof: '#8c3b3b', wall: '#efe3cf', label: 'Library' },
  { x: 1280, y: 1020, w: 88, h: 70, roof: '#3b6ea5', wall: '#f6e8c8', label: '' },
  { x: 1680, y: 1010, w: 88, h: 70, roof: '#b5542d', wall: '#f2dfba', label: '' },
  // Saltbell Harbor
  { x: 640, y: 1880, w: 100, h: 78, roof: '#2e7d6b', wall: '#efe3cf', label: 'Ferry Office' },
  { x: 840, y: 2020, w: 96, h: 74, roof: '#c98a2b', wall: '#f6e8c8', label: 'Chandlery' },
  { x: 560, y: 2040, w: 84, h: 66, roof: '#8c3b3b', wall: '#f2dfba', label: '' },
];

export const VILLAGERS = [
  { id: 'mira',  name: 'Mira the Ferryman', x: 790,  y: 1930, color: '#2e7d6b', line: 'The bell sank fifty years ago, yet the lake still hums on calm nights. Bring me its shards, walker.' },
  { id: 'pell',  name: 'Astronomer Pell',   x: 3020, y: 520,  color: '#5b4a8c', line: 'A shard fell near my dome and the stars have been gossiping ever since. Mind the frost sprites.' },
  { id: 'hart',  name: 'Widow Hart',        x: 2010, y: 700,  color: '#b5542d', line: 'My windmill grinds starlight on Tuesdays. A shard is caught in the sails — take it, with my blessing.' },
  { id: 'tom',   name: 'Tom Copperwick',    x: 1490, y: 1010, color: '#c98a2b', line: 'Rovers are parked by the market cross. Brass, stubborn, and faster than your boots. Press E to ride.' },
  { id: 'wren',  name: 'Wren of Pinehollow',x: 740,  y: 680,  color: '#3f7a3a', line: 'The heart-tree holds a shard in its roots. The slimes guard it, but your lantern swing scares them silly.' },
  { id: 'sable', name: 'Sable the Diver',   x: 1150, y: 1760, color: '#3b6ea5', line: 'I dive the ruin at dawn. Ring the bell whole again and I will teach you the lake’s true name.' },
];

export const ROVERS = [
  { id: 'rover-town',   x: 1620, y: 1210, angle: -0.6, color: '#c98a2b' },
  { id: 'rover-harbor', x: 900,  y: 1880, angle: 0.4,  color: '#2e7d6b' },
  { id: 'rover-mesa',   x: 2620, y: 1720, angle: 2.6,  color: '#b5542d' },
];

export const SHARDS = [
  { id: 'shard-forest', x: 700,  y: 560,  place: 'Pinehollow Heart' },
  { id: 'shard-windmill', x: 2050, y: 560, place: 'Widow Hart’s Windmill' },
  { id: 'shard-observatory', x: 3050, y: 360, place: 'Starfall Observatory' },
  { id: 'shard-mesa', x: 2920, y: 1780, place: 'Ember Mesa Arch' },
  { id: 'shard-harbor', x: 420, y: 2100, place: 'Saltbell Lighthouse' },
];

export const SHRINES = [
  { id: 'shrine-town', x: 1500, y: 1180, name: 'Copperwick Shrine' },
  { id: 'shrine-frost', x: 2720, y: 700, name: 'Frostveil Shrine' },
  { id: 'shrine-harbor', x: 700, y: 2080, name: 'Saltbell Shrine' },
  { id: 'shrine-mesa', x: 2780, y: 1980, name: 'Ember Shrine' },
];

// Scatter props once, deterministically, avoiding roads' centres roughly by
// keeping clear of landmark cores. kind: pine | oak | rock | flower | reed | cactus | snowpine
export function scatterProps() {
  const rnd = seededRandom(20261224);
  const props = [];
  const clear = (x, y) => LANDMARKS.every(l => (x - l.x) ** 2 + (y - l.y) ** 2 > 190 ** 2)
    && BUILDINGS.every(b => x < b.x - 30 || x > b.x + b.w + 30 || y < b.y - 30 || y > b.y + b.h + 30);
  const sprinkle = (kind, cx, cy, rx, ry, n, sMin, sMax) => {
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      if (x < 40 || y < 40 || x > WORLD.w - 40 || y > WORLD.h - 40 || !clear(x, y)) continue;
      props.push({ kind, x, y, s: sMin + rnd() * (sMax - sMin), tone: rnd() });
    }
  };
  sprinkle('pine', 700, 620, 700, 540, 260, 0.8, 1.5);
  sprinkle('snowpine', 2950, 520, 780, 560, 150, 0.8, 1.4);
  sprinkle('oak', 2050, 760, 540, 420, 90, 0.9, 1.5);
  sprinkle('oak', 1500, 1050, 760, 560, 70, 0.8, 1.3);
  sprinkle('flower', 1500, 1050, 900, 650, 220, 0.6, 1.1);
  sprinkle('flower', 2050, 760, 600, 460, 120, 0.6, 1.1);
  sprinkle('reed', 1180, 1500, 600, 420, 130, 0.7, 1.2);
  sprinkle('reed', 2150, 1450, 540, 440, 110, 0.7, 1.2);
  sprinkle('cactus', 2750, 1900, 780, 580, 80, 0.8, 1.4);
  sprinkle('rock', 1800, 1300, 1750, 1250, 170, 0.6, 1.6);
  sprinkle('rock', 2950, 520, 800, 580, 70, 0.7, 1.5);
  props.sort((a, b) => a.y - b.y);
  return props;
}

export function districtAt(x, y) {
  let best = null, bestScore = 1e9;
  for (const d of DISTRICTS) {
    const score = ((x - d.x) / d.rx) ** 2 + ((y - d.y) / d.ry) ** 2;
    if (score < bestScore) { bestScore = score; best = d; }
  }
  return bestScore <= 1 ? best : { id: 'wilds', name: 'The Open Wilds', kind: 'meadow' };
}

export function inWater(x, y) {
  const lake = DISTRICTS[0];
  return ((x - lake.x) / (lake.rx * 0.82)) ** 2 + ((y - lake.y) / (lake.ry * 0.82)) ** 2 < 1;
}
