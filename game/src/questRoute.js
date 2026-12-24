// questRoute.js — the Sunken Bell Route: a five-shard pilgrimage that pulls
// the player across every district, then home to the ruin in the lake.
// The route ribbon always points at the current objective, so choosing a
// road (or cutting cross-country) is the player's decision, not a maze.

import { LANDMARKS, SHARDS } from './worldData.js';

export const QUESTS = [
  {
    id: 'meet-mira', title: 'The Ferryman’s Request',
    text: 'Speak with Mira at Saltbell Harbor, south-west of Copperwick.',
    target: { x: 790, y: 1930, name: 'Mira the Ferryman' },
  },
  {
    id: 'shard-forest', title: 'Shard of the Heart-Tree',
    text: 'Recover the bell-shard from the roots of Pinehollow Heart (north-west forest).',
    target: { x: SHARDS[0].x, y: SHARDS[0].y, name: SHARDS[0].place },
  },
  {
    id: 'shard-windmill', title: 'Shard in the Sails',
    text: 'Climb to Widow Hart’s Windmill in Goldapple Orchard and free the caught shard.',
    target: { x: SHARDS[1].x, y: SHARDS[1].y, name: SHARDS[1].place },
  },
  {
    id: 'shard-observatory', title: 'Shard Among Stars',
    text: 'Cross Frostveil Heights to the Starfall Observatory; Pell is expecting you.',
    target: { x: SHARDS[2].x, y: SHARDS[2].y, name: SHARDS[2].place },
  },
  {
    id: 'shard-mesa', title: 'Shard Under the Arch',
    text: 'Ride south through Reedmarsh to Ember Mesa Arch for the fourth shard.',
    target: { x: SHARDS[3].x, y: SHARDS[3].y, name: SHARDS[3].place },
  },
  {
    id: 'shard-harbor', title: 'Shard of the Lighthouse',
    text: 'Return west to Saltbell Lighthouse; the last shard glints by its door.',
    target: { x: SHARDS[4].x, y: SHARDS[4].y, name: SHARDS[4].place },
  },
  {
    id: 'ring-bell', title: 'Ring the Sunken Bell',
    text: 'Carry all five shards to the Sunken Bell Ruin in Lanternmere Lake and ring it whole.',
    target: { x: 1180, y: 1500, name: 'Sunken Bell Ruin' },
  },
  {
    id: 'free-roam', title: 'Keeper of Lanternmere',
    text: 'The bell rings again. Explore freely: discover every landmark, rest at shrines, ride anywhere.',
    target: null,
  },
];

export function currentQuest(state) {
  return QUESTS[Math.min(state.questIndex, QUESTS.length - 1)];
}

// A dotted ribbon from the hero to the objective, gently bowed so it reads
// as a suggested route rather than a laser. Q toggles it.
export function routePoints(from, to, t) {
  if (!to) return [];
  const points = [];
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(4, Math.min(42, Math.floor(dist / 90)));
  const bend = Math.min(180, dist * 0.16);
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const nx = -(to.y - from.y) / (dist || 1), ny = (to.x - from.x) / (dist || 1);
  for (let i = 1; i < steps; i++) {
    const u = i / steps;
    const bow = Math.sin(u * Math.PI) * bend;
    points.push({
      x: from.x + (to.x - from.x) * u + nx * bow,
      y: from.y + (to.y - from.y) * u + ny * bow,
      pulse: 0.55 + 0.45 * Math.sin(t * 3.2 - u * 9),
      u,
    });
  }
  return points;
}

export function compassBearing(from, to) {
  if (!to) return '—';
  const deg = (Math.atan2(to.x - from.x, -(to.y - from.y)) * 180) / Math.PI;
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return names[Math.round(((deg + 360) % 360) / 45) % 8];
}

export function distanceLabel(from, to) {
  if (!to) return '';
  const metres = Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 4);
  return metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${metres} m`;
}

export function nearestLandmark(x, y) {
  let best = null, bestD = 1e18;
  for (const l of LANDMARKS) {
    const d = (x - l.x) ** 2 + (y - l.y) ** 2;
    if (d < bestD) { bestD = d; best = l; }
  }
  return { landmark: best, distance: Math.sqrt(bestD) };
}
