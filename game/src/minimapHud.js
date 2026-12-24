// minimapHud.js — the atlas the player carries: a corner minimap that
// always shows the route, and a full parchment map (M) whose districts,
// roads and landmark pins match the world exactly, because both are drawn
// from the same worldData the renderer uses.

import { DISTRICTS, LANDMARKS, ROADS, WORLD } from './worldData.js';
import { roundRect } from './terrainArt.js';

const MAP_GROUND = {
  meadow: '#8fbf6a', forest: '#5d9a58', water: '#57a8c4', sand: '#ecd9a0',
  desert: '#e5b26e', snow: '#f2f6f8', marsh: '#84bc90', orchard: '#a4cc72',
};

function paintMapBase(ctx, ox, oy, scale) {
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, WORLD.w * scale, WORLD.h * scale); ctx.clip();
  ctx.fillStyle = '#7fb35e'; ctx.fillRect(ox, oy, WORLD.w * scale, WORLD.h * scale);
  for (const d of DISTRICTS) {
    ctx.fillStyle = MAP_GROUND[d.kind];
    ctx.beginPath();
    ctx.ellipse(ox + d.x * scale, oy + d.y * scale, d.rx * scale, d.ry * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const lake = DISTRICTS[0];
  ctx.fillStyle = '#3f9dbd';
  ctx.beginPath();
  ctx.ellipse(ox + lake.x * scale, oy + lake.y * scale, lake.rx * 0.84 * scale, lake.ry * 0.84 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e3c98f'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, 26 * scale);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      const px = ox + x * scale, py = oy + y * scale;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    });
    ctx.stroke();
  }
  ctx.restore();
}

function pin(ctx, x, y, color, r = 7) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawMinimap(ctx, view, state, quest) {
  const w = 252, h = 182, x = view.w - w - 18, y = 16;
  const scale = Math.min((w - 16) / WORLD.w, (h - 40) / WORLD.h);
  const ox = x + (w - WORLD.w * scale) / 2, oy = y + 30;
  ctx.save();
  ctx.fillStyle = 'rgba(22,36,50,.88)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(243,229,195,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f3e5c3'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('✦ ATLAS', x + 14, y + 21);
  ctx.textAlign = 'right'; ctx.font = '13px Georgia, serif';
  ctx.fillText('M = map', x + w - 14, y + 21);
  paintMapBase(ctx, ox, oy, scale);
  for (const l of LANDMARKS) {
    pin(ctx, ox + l.x * scale, oy + l.y * scale, state.discovered.has(l.id) ? '#ffd97a' : '#b9c6cf', 4);
  }
  if (quest.target && state.showRoute) {
    ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ox + state.hero.x * scale, oy + state.hero.y * scale);
    ctx.lineTo(ox + quest.target.x * scale, oy + quest.target.y * scale);
    ctx.stroke(); ctx.setLineDash([]);
    pin(ctx, ox + quest.target.x * scale, oy + quest.target.y * scale, '#ff5d8f', 7);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', ox + quest.target.x * scale, oy + quest.target.y * scale + 4);
  }
  // Hero arrow, rotated to facing.
  const hx = ox + state.hero.x * scale, hy = oy + state.hero.y * scale;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(state.hero.facing);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1f7a72'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.restore();
  return { x, y, w, h };
}

export function drawFullMap(ctx, view, state, quest, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,30,.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  const pw = 1020, ph = 640, px = (view.w - pw) / 2, py = (view.h - ph) / 2;
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, px, py, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,98,56,.5)'; ctx.lineWidth = 2;
  roundRect(ctx, px + 14, py + 14, pw - 28, ph - 28, 16); ctx.stroke();
  ctx.fillStyle = '#33475b'; ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('✦  The Lanternmere Atlas  ✦', view.w / 2, py + 52);
  ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText('One valley, eight districts, five shards, and a bell that wants its voice back.', view.w / 2, py + 78);

  const scale = Math.min(700 / WORLD.w, 470 / WORLD.h);
  const ox = px + 44, oy = py + 104;
  ctx.save();
  roundRect(ctx, ox - 6, oy - 6, WORLD.w * scale + 12, WORLD.h * scale + 12, 12);
  ctx.fillStyle = '#e9d9a8'; ctx.fill();
  ctx.restore();
  paintMapBase(ctx, ox, oy, scale);

  // District names sit on their own ground.
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  for (const d of DISTRICTS) {
    ctx.fillStyle = 'rgba(34,52,66,.85)';
    ctx.fillText(d.name.toUpperCase(), ox + d.x * scale, oy + (d.y + d.ry * 0.62) * scale);
  }
  // Route ribbon across the parchment.
  if (quest.target && state.showRoute) {
    ctx.strokeStyle = '#e0447c'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -t * 26;
    ctx.beginPath();
    ctx.moveTo(ox + state.hero.x * scale, oy + state.hero.y * scale);
    const mx = ox + (state.hero.x + quest.target.x) / 2 * scale;
    const my = oy + (state.hero.y + quest.target.y) / 2 * scale - 34;
    ctx.quadraticCurveTo(mx, my, ox + quest.target.x * scale, oy + quest.target.y * scale);
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    const lx = ox + l.x * scale, ly = oy + l.y * scale;
    pin(ctx, lx, ly, state.discovered.has(l.id) ? '#e8a33d' : '#8fa3b0', 7);
    ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'left';
    const label = l.name;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(247,236,210,.92)';
    roundRect(ctx, lx + 10, ly - 11, tw + 12, 21, 9); ctx.fill();
    ctx.fillStyle = '#33475b'; ctx.fillText(label, lx + 16, ly + 4);
  }
  if (quest.target) {
    const tx = ox + quest.target.x * scale, ty = oy + quest.target.y * scale;
    const pulse = 12 + Math.sin(t * 4) * 3;
    ctx.strokeStyle = '#e0447c'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(tx, ty, pulse, 0, Math.PI * 2); ctx.stroke();
    pin(ctx, tx, ty, '#ff5d8f', 9);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', tx, ty + 5);
  }
  const hx = ox + state.hero.x * scale, hy = oy + state.hero.y * scale;
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#33475b'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('YOU', hx + 14, hy + 5);

  // Legend + quest card on the right of the parchment.
  const lx = px + 790, ly = py + 116;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#33475b'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Current task', lx, ly);
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#b5542d';
  wrapText(ctx, quest.title, lx, ly + 28, 196, 21);
  ctx.font = '14.5px Georgia, serif'; ctx.fillStyle = '#4a3d28';
  wrapText(ctx, quest.text, lx, ly + 86, 196, 20);
  const rows = [
    ['#ff5d8f', 'Task objective'],
    ['#e8a33d', 'Discovered landmark'],
    ['#8fa3b0', 'Undiscovered landmark'],
    ['#1f7a72', 'You, the walker'],
  ];
  ctx.font = '14.5px Georgia, serif';
  rows.forEach(([color, label], i) => {
    pin(ctx, lx + 8, ly + 212 + i * 30, color, 7);
    ctx.fillStyle = '#4a3d28'; ctx.fillText(label, lx + 26, ly + 217 + i * 30);
  });
  ctx.fillStyle = '#33475b'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Bell-shards  ${state.shards} / 5`, lx, ly + 356);
  ctx.fillText(`Landmarks  ${state.discovered.size} / ${LANDMARKS.length}`, lx, ly + 384);
  ctx.font = 'italic 14px Georgia, serif'; ctx.fillStyle = '#6b5636';
  wrapText(ctx, 'Ride a brass rover (E) to cross the valley fast; rest at a shrine (R) to heal and set dawn.', lx, ly + 420, 196, 19);
  ctx.textAlign = 'center'; ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#33475b';
  ctx.fillText('Press M or Esc to fold the atlas away', view.w / 2, py + ph - 26);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy); line = word; cy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineHeight;
}
