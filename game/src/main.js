// main.js — Lanternmere Atlas: an open-world valley you cross on foot or by
// brass rover, following a dotted route between landmarks to recover the
// five shards of the sunken bell. Keyboard + mouse, fully offline, one
// canvas. Systems: walking/sprinting with stamina, rover driving, lantern
// combat against slimes, villager dialogue, a quest chain, discovery,
// shrine rests, a day cycle, weather motes, and a parchment atlas map.

import {
  LANDMARKS, ROVERS, SHARDS, SHRINES, VILLAGERS, WORLD,
  districtAt, inWater, scatterProps, seededRandom,
} from './worldData.js';
import {
  drawAllBuildings, drawGround, drawLandmark, drawProp, roundRect, visibleLandmarks,
} from './terrainArt.js';
import { drawHero, drawRover, drawSlime, drawVillager } from './characterRig.js';
import {
  compassBearing, currentQuest, distanceLabel, nearestLandmark, routePoints,
} from './questRoute.js';
import { drawFullMap, drawMinimap, wrapText } from './minimapHud.js';

const canvas = document.getElementById('world');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 720 };
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const props = scatterProps();
const state = {
  hero: { x: 1500, y: 1240, facing: -Math.PI / 2, moving: false, sprinting: false, swing: 0 },
  cam: { x: 860, y: 880 },
  keys: new Set(),
  mouse: { x: 640, y: 360, down: false },
  questIndex: 0,
  shards: 0,
  collected: new Set(),
  discovered: new Set(['town']),
  coins: 24,
  hp: 100, maxHp: 100, stamina: 100,
  riding: null,
  dialogue: null,
  toast: null,
  banner: null,
  mapOpen: false,
  showRoute: true,
  started: false,
  won: false,
  dayT: 0.16, // 0 dawn … 0.5 noon … 1 midnight-ish, wraps
  time: 0,
  particles: [],
  rovers: ROVERS.map(r => ({ ...r, speed: 0 })),
  slimes: spawnSlimes(),
};

function spawnSlimes() {
  const rnd = seededRandom(777);
  const homes = [
    [700, 700], [820, 520], [2050, 760], [2950, 560], [2800, 760],
    [2750, 1980], [2150, 1560], [520, 1900], [1700, 900], [2400, 1200],
  ];
  return homes.map(([x, y], i) => ({
    x: x + (rnd() - 0.5) * 160, y: y + (rnd() - 0.5) * 160,
    homeX: x, homeY: y, hp: 3, maxHp: 3, seed: i * 1.7,
    kind: x > 2400 && y < 1000 ? 'frost' : 'moss',
    vx: 0, vy: 0, hurt: 0, respawn: 0,
  }));
}

// ---------- audio: tiny WebAudio chimes, created on first input ----------
let audio = null;
function chime(freq, dur = 0.18, gain = 0.06, type = 'sine') {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* silent valley is fine */ }
}
const sfx = {
  talk: () => chime(660, 0.12),
  shard: () => { chime(880, 0.3, 0.08); setTimeout(() => chime(1320, 0.42, 0.07), 110); },
  swing: () => chime(320, 0.08, 0.03, 'triangle'),
  hit: () => chime(180, 0.14, 0.07, 'square'),
  coin: () => chime(1180, 0.12, 0.05),
  bell: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => chime(f, 1.1, 0.09), i * 190)); },
};

// ---------- helpers ----------
function toast(text, sub = '') {
  state.toast = { text, sub, until: state.time + 4.2 };
}
function banner(text, sub = '') {
  state.banner = { text, sub, until: state.time + 4.6 };
}
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + Math.random() * 0.6, color, r: 2.5 + Math.random() * 3.5,
    });
  }
}
function clampHero() {
  state.hero.x = Math.max(56, Math.min(WORLD.w - 56, state.hero.x));
  state.hero.y = Math.max(70, Math.min(WORLD.h - 40, state.hero.y));
}
function quest() { return currentQuest(state); }

function advanceQuest() {
  state.questIndex = Math.min(state.questIndex + 1, 7);
  const q = quest();
  banner(q.title, q.text);
  sfx.shard();
}

// ---------- screenshot staging: real game states, posed for the camera ----------
function stageShot(name) {
  state.started = true;
  if (name === 'cover') {
    state.hero.x = 1240; state.hero.y = 1410; state.hero.facing = -2.2;
    state.questIndex = 1; state.shards = 0; state.dayT = 0.18;
    state.discovered = new Set(['town', 'harbor', 'ruin']);
    state.banner = { text: 'Lanternmere Atlas', sub: 'The Sunken Bell Route — recover five shards, ring the bell whole', until: 1e9 };
  } else if (name === 'map') {
    state.hero.x = 1760; state.hero.y = 980; state.hero.facing = -0.5;
    state.questIndex = 3; state.shards = 2; state.mapOpen = true; state.dayT = 0.22;
    state.discovered = new Set(['town', 'harbor', 'forest', 'windmill', 'marsh']);
    state.collected = new Set(['shard-forest', 'shard-windmill']);
  } else if (name === 'rover') {
    const rover = state.rovers[0];
    rover.x = 1820; rover.y = 890; rover.angle = -0.62; rover.speed = 360;
    state.riding = rover;
    state.hero.x = rover.x; state.hero.y = rover.y; state.hero.facing = rover.angle;
    state.questIndex = 2; state.shards = 1; state.dayT = 0.3;
    state.discovered = new Set(['town', 'forest', 'harbor']);
    state.collected = new Set(['shard-forest']);
    toast('Brass rover — full sail!', 'W/S drive · A/D steer · E step off · roads are fastest');
  } else if (name === 'shrine') {
    state.hero.x = 2720; state.hero.y = 800; state.hero.facing = -Math.PI / 2;
    state.questIndex = 3; state.shards = 2; state.dayT = 0.46;
    state.discovered = new Set(['town', 'forest', 'windmill', 'harbor', 'shrine', 'observatory']);
    state.collected = new Set(['shard-forest', 'shard-windmill']);
    state.dialogue = {
      name: 'Astronomer Pell',
      line: 'Two shards singing already! The observatory shard glints north-east of the shrine — mind the frost sprites, walker.',
    };
    burst(2720, 700, '#ffd97a', 26);
  }
  snapCamera();
  if (name === 'cover') { state.cam.x = 760; state.cam.y = 760; }
  if (name === 'rover') { state.cam.x = 1240; state.cam.y = 470; }
}
function snapCamera() {
  state.cam.x = Math.max(0, Math.min(WORLD.w - view.w, state.hero.x - view.w / 2));
  state.cam.y = Math.max(0, Math.min(WORLD.h - view.h, state.hero.y - view.h / 2));
}
if (shot) stageShot(shot);

// ---------- input ----------
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  state.keys.add(k);
  if (!state.started && (k === 'enter' || k === ' ')) {
    state.started = true;
    banner(quest().title, quest().text);
    return;
  }
  if (k === 'm') { state.mapOpen = !state.mapOpen; chime(520, 0.1); }
  if (k === 'escape') { state.mapOpen = false; state.dialogue = null; }
  if (k === 'q') { state.showRoute = !state.showRoute; toast(state.showRoute ? 'Route ribbon shown' : 'Route ribbon hidden', 'Q toggles the dotted route to your task'); }
  if (k === 'e') interact();
  if (k === 'r') restAtShrine();
  if (k === ' ' || k === 'f') swingLantern();
});
addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  state.mouse.x = (e.clientX - rect.left) / rect.width * view.w;
  state.mouse.y = (e.clientY - rect.top) / rect.height * view.h;
});
canvas.addEventListener('mousedown', () => {
  if (!state.started) { state.started = true; banner(quest().title, quest().text); return; }
  swingLantern();
});

function swingLantern() {
  if (state.riding || state.hero.swing > 0 || state.mapOpen) return;
  const wx = state.cam.x + state.mouse.x, wy = state.cam.y + state.mouse.y;
  state.hero.facing = Math.atan2(wy - state.hero.y, wx - state.hero.x);
  state.hero.swing = 0.28;
  sfx.swing();
  for (const s of state.slimes) {
    if (s.respawn > 0) continue;
    const d = Math.hypot(s.x - state.hero.x, s.y - state.hero.y);
    if (d < 104) {
      s.hp -= 1; s.hurt = 0.3;
      s.vx += Math.cos(state.hero.facing) * 260;
      s.vy += Math.sin(state.hero.facing) * 260;
      burst(s.x, s.y - 20, s.kind === 'frost' ? '#bfe9ff' : '#b7e6a2', 10);
      sfx.hit();
      if (s.hp <= 0) {
        s.respawn = 24; s.hp = s.maxHp;
        state.coins += 6;
        burst(s.x, s.y - 16, '#ffd97a', 20);
        toast('+6 copper coins', 'The slime melts into giggles and loose change.');
        sfx.coin();
      }
    }
  }
}

function nearestInteractable() {
  const h = state.hero;
  if (state.riding) return { kind: 'dismount', label: 'E — step off the rover' };
  for (const v of VILLAGERS) {
    if (Math.hypot(v.x - h.x, v.y - h.y) < 96) return { kind: 'talk', villager: v, label: `E — talk with ${v.name}` };
  }
  for (const r of state.rovers) {
    if (Math.hypot(r.x - h.x, r.y - h.y) < 104) return { kind: 'ride', rover: r, label: 'E — ride the brass rover' };
  }
  for (const s of SHRINES) {
    if (Math.hypot(s.x - h.x, s.y - h.y) < 110) return { kind: 'shrine', shrine: s, label: `R — rest at ${s.name}` };
  }
  if (Math.hypot(1180 - h.x, 1500 - h.y) < 150) {
    return { kind: 'bell', label: state.shards >= 5 ? 'E — ring the Sunken Bell!' : `The bell needs ${5 - state.shards} more shard(s)` };
  }
  return null;
}

function interact() {
  const found = nearestInteractable();
  if (!found) return;
  if (found.kind === 'talk') {
    state.dialogue = { name: found.villager.name, line: found.villager.line };
    sfx.talk();
    if (found.villager.id === 'mira' && state.questIndex === 0) advanceQuest();
  } else if (found.kind === 'ride') {
    state.riding = found.rover;
    state.hero.x = found.rover.x; state.hero.y = found.rover.y;
    toast('Aboard the brass rover', 'W/S drive · A/D steer · Shift boost · E step off');
    chime(440, 0.16);
  } else if (found.kind === 'dismount') {
    const r = state.riding;
    state.hero.x = r.x + Math.cos(r.angle + Math.PI / 2) * 64;
    state.hero.y = r.y + Math.sin(r.angle + Math.PI / 2) * 64;
    r.speed = 0; state.riding = null;
    clampHero();
  } else if (found.kind === 'bell' && state.shards >= 5 && !state.won) {
    state.won = true;
    state.questIndex = 7;
    sfx.bell();
    burst(1180, 1400, '#ffd97a', 90);
    banner('✦ The Sunken Bell Rings Again ✦',
      `Lanternmere is whole. Landmarks discovered ${state.discovered.size}/${LANDMARKS.length} · coins ${state.coins}. Free-roam the valley!`);
  }
}

function restAtShrine() {
  const near = SHRINES.find(s => Math.hypot(s.x - state.hero.x, s.y - state.hero.y) < 130);
  if (!near) { toast('No shrine nearby', 'Shrines glow on the atlas (M). Resting heals and sets dawn.'); return; }
  state.hp = state.maxHp; state.stamina = 100; state.dayT = 0.04;
  burst(near.x, near.y - 40, '#ffd97a', 30);
  toast(`Rested at ${near.name}`, 'Health restored · a clear morning over Lanternmere');
  sfx.shard();
}

// ---------- update ----------
function update(dt) {
  state.time += dt;
  state.dayT = (state.dayT + dt / 240) % 1;
  const h = state.hero;
  h.swing = Math.max(0, h.swing - dt);

  if (state.started && !state.mapOpen && !shot) {
    if (state.riding) updateRover(dt);
    else updateWalker(dt);
  }
  clampHero();

  // Camera eases after the hero, looking slightly toward travel.
  const lookX = h.x + Math.cos(h.facing) * 70 - view.w / 2;
  const lookY = h.y + Math.sin(h.facing) * 50 - view.h / 2;
  if (!shot) {
    state.cam.x += (Math.max(0, Math.min(WORLD.w - view.w, lookX)) - state.cam.x) * Math.min(1, dt * 4.5);
    state.cam.y += (Math.max(0, Math.min(WORLD.h - view.h, lookY)) - state.cam.y) * Math.min(1, dt * 4.5);
  }

  updateSlimes(dt);
  updatePickups();
  updateDiscovery();
  state.particles = state.particles.filter(p => (p.life -= dt) > 0);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; }
  if (state.dialogue && Math.hypot(h.x, h.y) > 0 && state.keys.size && !shot) {
    // Walking away closes the chat after a beat; standing still keeps it.
    if (h.moving) state.dialogue = null;
  }
}

function updateWalker(dt) {
  const h = state.hero, k = state.keys;
  let dx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
  let dy = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0);
  h.moving = dx !== 0 || dy !== 0;
  const wantSprint = (k.has('shift')) && state.stamina > 1;
  h.sprinting = wantSprint && h.moving;
  if (h.sprinting) state.stamina = Math.max(0, state.stamina - dt * 26);
  else state.stamina = Math.min(100, state.stamina + dt * 15);
  if (h.moving) {
    const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    h.facing = Math.atan2(dy, dx);
    let speed = h.sprinting ? 348 : 218;
    if (inWater(h.x, h.y)) speed *= 0.48; // wading the mere is slow, scenic work
    if (districtAt(h.x, h.y).kind === 'snow') speed *= 0.86;
    h.x += dx * speed * dt; h.y += dy * speed * dt;
    if (Math.random() < dt * 7) {
      state.particles.push({
        x: h.x + (Math.random() - 0.5) * 22, y: h.y + 4,
        vx: -dx * 24, vy: -14, life: 0.45, color: 'rgba(255,244,200,.8)', r: 2.6,
      });
    }
  }
}

function updateRover(dt) {
  const r = state.riding, k = state.keys, h = state.hero;
  const throttle = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0);
  const steer = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
  const boost = k.has('shift') ? 1.45 : 1;
  r.speed += throttle * 430 * dt;
  if (!shot) r.speed *= Math.pow(0.42, dt); // rolling drag
  r.speed = Math.max(-170, Math.min(470 * boost, r.speed));
  if (Math.abs(r.speed) > 8) r.angle += steer * dt * 1.9 * Math.sign(r.speed) * Math.min(1, Math.abs(r.speed) / 220);
  const nx = r.x + Math.cos(r.angle) * r.speed * dt;
  const ny = r.y + Math.sin(r.angle) * r.speed * dt;
  if (!inWater(nx, ny)) { r.x = nx; r.y = ny; }
  else { r.speed *= 0.4; if (Math.abs(r.speed) > 60) toast('The rover refuses the lake', 'Brass boats on wheels still fear deep water.'); }
  r.x = Math.max(70, Math.min(WORLD.w - 70, r.x));
  r.y = Math.max(80, Math.min(WORLD.h - 50, r.y));
  h.x = r.x; h.y = r.y; h.facing = r.angle;
  h.moving = Math.abs(r.speed) > 20;
  if (h.moving && Math.random() < dt * 16) {
    state.particles.push({
      x: r.x - Math.cos(r.angle) * 52, y: r.y - Math.sin(r.angle) * 52 + 10,
      vx: -Math.cos(r.angle) * 60, vy: -26, life: 0.6, color: 'rgba(230,207,150,.85)', r: 4,
    });
  }
}

function updateSlimes(dt) {
  const h = state.hero;
  for (const s of state.slimes) {
    if (s.respawn > 0) { s.respawn -= dt; continue; }
    s.hurt = Math.max(0, s.hurt - dt);
    const d = Math.hypot(h.x - s.x, h.y - s.y);
    let ax = 0, ay = 0;
    if (d < 300 && d > 54) { ax = (h.x - s.x) / d * 120; ay = (h.y - s.y) / d * 120; }
    else if (d >= 300) { ax = (s.homeX - s.x) * 0.5; ay = (s.homeY - s.y) * 0.5; }
    s.vx = (s.vx + ax * dt) * Math.pow(0.25, dt);
    s.vy = (s.vy + ay * dt) * Math.pow(0.25, dt);
    s.x += s.vx * dt * 3.2; s.y += s.vy * dt * 3.2;
    if (d < 52 && s.hurt <= 0 && !state.riding) {
      s.hurt = 0.9;
      state.hp = Math.max(1, state.hp - 7);
      burst(h.x, h.y - 34, '#ff8fab', 8);
      sfx.hit();
      if (state.hp <= 8) toast('Your lantern gutters…', 'Rest at a shrine (R nearby) to recover.');
    }
  }
}

function updatePickups() {
  const h = state.hero;
  for (const shard of SHARDS) {
    if (state.collected.has(shard.id)) continue;
    if (Math.hypot(shard.x - h.x, shard.y - h.y) < 74) {
      state.collected.add(shard.id);
      state.shards += 1;
      burst(shard.x, shard.y - 30, '#ffd97a', 42);
      toast(`✦ Bell-shard recovered — ${state.shards} / 5`, shard.place);
      sfx.shard();
      const expected = { 'shard-forest': 1, 'shard-windmill': 2, 'shard-observatory': 3, 'shard-mesa': 4, 'shard-harbor': 5 };
      if (state.questIndex === expected[shard.id]) advanceQuest();
      else if (state.shards >= 5 && state.questIndex < 6) { state.questIndex = 6; banner(quest().title, quest().text); }
    }
  }
}

function updateDiscovery() {
  const { landmark, distance } = nearestLandmark(state.hero.x, state.hero.y);
  if (distance < 210 && !state.discovered.has(landmark.id)) {
    state.discovered.add(landmark.id);
    state.coins += 10;
    toast(`✦ Discovered: ${landmark.name}  (+10 coins)`, landmark.lore);
    chime(990, 0.25, 0.06);
  }
}

// ---------- drawing ----------
function dayTint() {
  const t = state.dayT;
  // Keyframes: dawn gold → noon clear → dusk amber → night indigo.
  const stops = [
    [0.0, 'rgba(255,183,120,0.20)'], [0.12, 'rgba(255,240,200,0.05)'],
    [0.34, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,140,80,0.24)'],
    [0.64, 'rgba(24,36,86,0.42)'], [0.82, 'rgba(16,26,70,0.5)'], [1.0, 'rgba(255,183,120,0.20)'],
  ];
  const tt = t;
  for (let i = 0; i < stops.length - 1; i++) {
    if (tt >= stops[i][0] && tt <= stops[i + 1][0]) return stops[i][1];
  }
  return 'rgba(0,0,0,0)';
}
function clockLabel() {
  const hours = (6 + state.dayT * 24) % 24;
  const hh = Math.floor(hours), mm = Math.floor((hours - hh) * 60);
  const phase = hours < 7 ? 'Dawn' : hours < 12 ? 'Morning' : hours < 17 ? 'Afternoon' : hours < 20 ? 'Dusk' : 'Night';
  return `${phase} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function drawWorld() {
  const cam = state.cam, t = state.time;
  ctx.save();
  ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
  drawGround(ctx, cam, view, t);

  // Route ribbon under everything that stands up.
  const q = quest();
  if (q.target && state.showRoute && state.started) {
    for (const p of routePoints(state.hero, q.target, t)) {
      ctx.fillStyle = `rgba(255,93,143,${0.35 + p.pulse * 0.55})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 6 + p.pulse * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    // Objective beacon: a pillar of light you can navigate by.
    const tx = q.target.x, ty = q.target.y;
    const beam = ctx.createLinearGradient(0, ty - 320, 0, ty);
    beam.addColorStop(0, 'rgba(255,93,143,0)'); beam.addColorStop(1, 'rgba(255,93,143,.4)');
    ctx.fillStyle = beam; ctx.fillRect(tx - 15, ty - 320, 30, 320);
    ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(tx, ty, 44 + Math.sin(t * 3.4) * 7, 17, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath(); ctx.arc(tx, ty - 86 + Math.sin(t * 3) * 7, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', tx, ty - 79 + Math.sin(t * 3) * 7);
  }

  // Shards glint where they fell.
  for (const shard of SHARDS) {
    if (state.collected.has(shard.id)) continue;
    const bobY = Math.sin(t * 2.6 + shard.x) * 6;
    ctx.fillStyle = 'rgba(255,217,122,.35)';
    ctx.beginPath(); ctx.arc(shard.x, shard.y - 34 + bobY, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath();
    ctx.moveTo(shard.x, shard.y - 66 + bobY);
    ctx.lineTo(shard.x + 17, shard.y - 30 + bobY);
    ctx.lineTo(shard.x + 6, shard.y - 8 + bobY);
    ctx.lineTo(shard.x - 14, shard.y - 22 + bobY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(shard.x, shard.y - 38 + bobY, 5.5, 0, Math.PI * 2); ctx.fill();
  }

  // Y-sorted standees: props, buildings, landmarks, people, slimes, rovers, hero.
  const standees = [];
  for (const p of props) {
    if (p.x < cam.x - 90 || p.x > cam.x + view.w + 90 || p.y < cam.y - 130 || p.y > cam.y + view.h + 90) continue;
    standees.push({ y: p.y, draw: () => drawProp(ctx, p, t) });
  }
  standees.push({ y: 1050, draw: () => drawAllBuildings(ctx, cam, view) });
  for (const l of visibleLandmarks(cam, view)) {
    standees.push({ y: l.y + 6, draw: () => drawLandmark(ctx, l, t, state.discovered.has(l.id)) });
  }
  for (const v of VILLAGERS) {
    const near = Math.hypot(v.x - state.hero.x, v.y - state.hero.y) < 110;
    standees.push({ y: v.y, draw: () => drawVillager(ctx, v, t, near) });
  }
  for (const s of state.slimes) {
    if (s.respawn > 0) continue;
    standees.push({ y: s.y, draw: () => drawSlime(ctx, s, t) });
  }
  for (const r of state.rovers) {
    standees.push({ y: r.y + 8, draw: () => drawRover(ctx, r, t, state.riding === r) });
  }
  if (!state.riding) standees.push({ y: state.hero.y + 4, draw: () => drawHero(ctx, state.hero, t) });
  standees.sort((a, b) => a.y - b.y);
  for (const s of standees) s.draw();

  for (const p of state.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Day-cycle tint + vignette.
  ctx.fillStyle = dayTint(); ctx.fillRect(0, 0, view.w, view.h);
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,20,30,.34)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, view.w, view.h);
  // Drifting motes / fireflies.
  ctx.fillStyle = 'rgba(255,240,190,.75)';
  for (let i = 0; i < 34; i++) {
    const x = ((i * 379 + t * (14 + i % 5 * 6)) % (view.w + 60)) - 30;
    const y = (i * 173) % view.h + Math.sin(t * 1.7 + i * 2.1) * 16;
    ctx.beginPath(); ctx.arc(x, y, 1.8 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(22,36,50,.88)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(243,229,195,.55)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawHud() {
  const q = quest(), h = state.hero;
  // Quest card, top-left.
  panel(16, 16, 392, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('✦ CURRENT TASK', 34, 42);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(q.title, 34, 68);
  ctx.fillStyle = '#e8ddc2'; ctx.font = '15px Georgia, serif';
  wrapText(ctx, q.text, 34, 90, 356, 19);
  if (q.target) {
    ctx.fillStyle = '#ff9dbd'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(`${compassBearing(h, q.target)} · ${distanceLabel(h, q.target)}`, 392, 42);
    ctx.textAlign = 'left';
  }

  drawMinimap(ctx, view, state, q);

  // Status card, bottom-left: health, stamina, shards, coins, district, clock.
  panel(16, view.h - 118, 356, 102);
  ctx.fillStyle = '#f3e5c3'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`♥ Health`, 34, view.h - 88);
  ctx.font = 'italic 13.5px Georgia, serif'; ctx.fillStyle = '#bcd6e8'; ctx.textAlign = 'right';
  ctx.fillText(districtAt(h.x, h.y).name, 356, view.h - 88); ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,.18)'; roundRect(ctx, 116, view.h - 100, 124, 13, 6); ctx.fill();
  ctx.fillStyle = '#ff8fab'; roundRect(ctx, 116, view.h - 100, 124 * state.hp / state.maxHp, 13, 6); ctx.fill();
  ctx.fillStyle = '#f3e5c3'; ctx.fillText('⚡ Stamina', 34, view.h - 62);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; roundRect(ctx, 116, view.h - 74, 124, 13, 6); ctx.fill();
  ctx.fillStyle = '#7fd0dd'; roundRect(ctx, 116, view.h - 74, 124 * state.stamina / 100, 13, 6); ctx.fill();
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#ffd97a';
  ctx.fillText(`🔔 Shards ${state.shards}/5`, 34, view.h - 32);
  ctx.fillText(`🪙 ${state.coins}`, 170, view.h - 32);
  ctx.fillStyle = '#e8ddc2'; ctx.font = '15px Georgia, serif';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`${clockLabel()}`, 250, view.h - 32);

  // Controls / vehicle card, bottom-right.
  panel(view.w - 372, view.h - 118, 356, 102);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(state.riding ? '🛞 BRASS ROVER' : '🧭 ON FOOT', view.w - 354, view.h - 88);
  ctx.fillStyle = '#f7ecd2'; ctx.font = '15.5px Georgia, serif';
  if (state.riding) {
    const kmh = Math.abs(Math.round(state.riding.speed / 7));
    ctx.fillText(`Speed ${kmh} km/h · W/S drive · A/D steer`, view.w - 354, view.h - 62);
    ctx.fillText('Shift boost · E step off · follow the pink route', view.w - 354, view.h - 38);
  } else {
    ctx.fillText('WASD walk · Shift sprint · Click lantern swing', view.w - 354, view.h - 62);
    ctx.fillText('E talk / ride · M atlas map · Q route · R shrine rest', view.w - 354, view.h - 38);
  }

  // Interact prompt.
  const found = nearestInteractable();
  if (found && state.started && !state.mapOpen && !state.dialogue) {
    ctx.font = 'bold 18px Georgia, serif';
    const w = ctx.measureText(found.label).width + 40;
    panel(view.w / 2 - w / 2, view.h - 176, w, 42);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(found.label, view.w / 2, view.h - 149);
    ctx.textAlign = 'left';
  }

  // Dialogue box.
  if (state.dialogue) {
    panel(240, view.h - 262, 800, 92);
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(state.dialogue.name, 268, view.h - 230);
    ctx.fillStyle = '#f7ecd2'; ctx.font = '17.5px Georgia, serif';
    wrapText(ctx, `“${state.dialogue.line}”`, 268, view.h - 202, 744, 23);
  }

  // Toast.
  if (state.toast && state.time < state.toast.until) {
    ctx.font = 'bold 19px Georgia, serif';
    const w = Math.max(ctx.measureText(state.toast.text).width, 320) + 48;
    panel(view.w / 2 - w / 2, 148, w, state.toast.sub ? 66 : 46);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(state.toast.text, view.w / 2, 178);
    if (state.toast.sub) {
      ctx.fillStyle = '#e8ddc2'; ctx.font = '14.5px Georgia, serif';
      ctx.fillText(state.toast.sub, view.w / 2, 200);
    }
    ctx.textAlign = 'left';
  }

  // Banner (quest / title).
  if (state.banner && state.time < state.banner.until) {
    const grad = ctx.createLinearGradient(0, 250, 0, 400);
    grad.addColorStop(0, 'rgba(22,36,50,0)');
    grad.addColorStop(0.5, 'rgba(22,36,50,.78)');
    grad.addColorStop(1, 'rgba(22,36,50,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 248, view.w, 150);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(state.banner.text, view.w / 2, 322);
    ctx.fillStyle = '#f7ecd2'; ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText(state.banner.sub, view.w / 2, 354);
    ctx.textAlign = 'left';
  }

  if (!state.started) drawTitle();
  if (state.mapOpen) drawFullMap(ctx, view, state, q, state.time);
}

function drawTitle() {
  ctx.fillStyle = 'rgba(12,24,36,.55)'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('Lanternmere Atlas', view.w / 2, 238);
  ctx.fillStyle = '#f7ecd2'; ctx.font = 'italic 25px Georgia, serif';
  ctx.fillText('The Sunken Bell Route — an open-world valley to cross on foot or by brass rover', view.w / 2, 282);
  ctx.font = '19px Georgia, serif';
  const lines = [
    'Recover five bell-shards from forest, windmill, observatory, mesa and lighthouse,',
    'then ring the bell in the lake whole again. Follow the pink route — or wander.',
    '',
    'WASD walk · Shift sprint · E talk / ride · Click lantern swing · M atlas map',
  ];
  lines.forEach((line, i) => ctx.fillText(line, view.w / 2, 344 + i * 30));
  const pulse = 0.72 + Math.sin(state.time * 3.4) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('Press Enter to begin the route', view.w / 2, 540);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  ctx.clearRect(0, 0, view.w, view.h);
  drawWorld();
  drawHud();
  requestAnimationFrame(frame);
}
if (!shot) snapCamera();
requestAnimationFrame(frame);
