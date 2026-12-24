// terrainArt.js — painterly top-down rendering for Lanternmere.
// Ground is layered soft ellipses, roads are warm ribbons, and every
// landmark is drawn as a small readable icon-with-a-shadow so the horizon
// pulls the player forward even at minimap scale.

import { BUILDINGS, DISTRICTS, LANDMARKS, ROADS, WORLD } from './worldData.js';

const GROUND = {
  meadow: '#79b657', forest: '#4d8a4a', water: '#3f8fb5', sand: '#e6cf96',
  desert: '#dfa860', snow: '#eef3f6', marsh: '#6fae7e', orchard: '#8fbf5a',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGround(ctx, cam, view, t) {
  ctx.fillStyle = '#6cab52';
  ctx.fillRect(cam.x - 60, cam.y - 60, view.w + 120, view.h + 120);
  // Mowing stripes give the meadow grain without texture files.
  ctx.save();
  ctx.globalAlpha = 0.05; ctx.fillStyle = '#ffffff';
  for (let x = Math.floor(cam.x / 180) * 180; x < cam.x + view.w + 180; x += 360) {
    ctx.fillRect(x, cam.y - 60, 180, view.h + 120);
  }
  ctx.restore();
  for (const d of DISTRICTS) {
    if (d.x + d.rx < cam.x - 80 || d.x - d.rx > cam.x + view.w + 80) continue;
    if (d.y + d.ry < cam.y - 80 || d.y - d.ry > cam.y + view.h + 80) continue;
    const grad = ctx.createRadialGradient(d.x, d.y, 40, d.x, d.y, Math.max(d.rx, d.ry));
    grad.addColorStop(0, GROUND[d.kind]);
    grad.addColorStop(0.78, GROUND[d.kind]);
    grad.addColorStop(1, 'rgba(108,171,82,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(d.x, d.y, d.rx, d.ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawLake(ctx, t);
  drawRoads(ctx);
  // World edge: a hedge of dark hills so the valley feels held, not clipped.
  ctx.strokeStyle = 'rgba(38,74,52,.85)'; ctx.lineWidth = 46;
  ctx.strokeRect(8, 8, WORLD.w - 16, WORLD.h - 16);
  ctx.strokeStyle = 'rgba(255,244,200,.5)'; ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, WORLD.w - 68, WORLD.h - 68);
}

function drawLake(ctx, t) {
  const lake = DISTRICTS[0];
  ctx.save();
  ctx.beginPath(); ctx.ellipse(lake.x, lake.y, lake.rx * 0.84, lake.ry * 0.84, 0, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(lake.x - 120, lake.y - 90, 60, lake.x, lake.y, lake.rx);
  grad.addColorStop(0, '#7fd0dd'); grad.addColorStop(0.55, '#3f9dbd'); grad.addColorStop(1, '#2b7396');
  ctx.fillStyle = grad; ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const y = lake.y - lake.ry * 0.7 + i * 24 + Math.sin(t * 1.4 + i) * 4;
    const x = lake.x - lake.rx * 0.72 + ((i * 173) % 620);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 34, y - 7, x + 68, y); ctx.stroke();
  }
  // Lantern buoys: the lake's namesake, drifting in a slow ring.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + t * 0.03;
    const x = lake.x + Math.cos(a) * lake.rx * 0.55;
    const y = lake.y + Math.sin(a) * lake.ry * 0.55 + Math.sin(t * 2 + i * 2) * 3;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,122,.28)';
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#e9d9a8'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.ellipse(lake.x, lake.y, lake.rx * 0.85, lake.ry * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawRoads(ctx) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[44, '#c9a86a'], [34, '#e3c98f'], [4, 'rgba(255,250,230,.65)']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    ctx.setLineDash(pass[0] === 4 ? [26, 30] : []);
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  // Causeway planks into the ruin.
  ctx.fillStyle = '#8a6238';
  for (let y = 1540; y < 1780; y += 26) ctx.fillRect(1146, y, 68, 16);
}

export function drawProp(ctx, p, t) {
  const sway = Math.sin(t * 1.3 + p.x * 0.01) * 2;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
  if (p.kind === 'pine' || p.kind === 'snowpine') {
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(6, 4, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4630'; ctx.fillRect(-4, -8, 8, 18);
    const greens = p.kind === 'pine' ? ['#2e6b3e', '#38804a', '#45a05a'] : ['#3a7a63', '#4c9478', '#e8f2f4'];
    greens.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(sway * (i + 1) * 0.4, -66 + i * 20);
      ctx.lineTo(-30 + i * 5, -14 + i * 14);
      ctx.lineTo(30 - i * 5, -14 + i * 14);
      ctx.closePath(); ctx.fill();
    });
  } else if (p.kind === 'oak') {
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    ctx.beginPath(); ctx.ellipse(8, 6, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#74522f'; ctx.fillRect(-5, -16, 10, 26);
    const cols = ['#4d9440', '#5fae4c', '#79c25e'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(sway + (i - 1) * 17, -34 - (i === 1 ? 14 : 0), 27 - i * 3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#f2c94c';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-20 + i * 10, -30 + (i % 3) * 9, 3.4, 0, Math.PI * 2); ctx.fill(); }
  } else if (p.kind === 'rock') {
    ctx.fillStyle = p.tone > 0.5 ? '#9aa3a8' : '#7e8a90';
    ctx.beginPath();
    ctx.moveTo(-20, 8); ctx.lineTo(-10, -14); ctx.lineTo(8, -20); ctx.lineTo(22, 2); ctx.lineTo(14, 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(8, -20); ctx.lineTo(12, -6); ctx.lineTo(-2, -4); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'flower') {
    const cols = ['#ff8fab', '#ffd97a', '#ffffff', '#c39bff'];
    ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = -10 + i * 7;
      ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x + sway * 0.4, -8); ctx.stroke();
      ctx.fillStyle = cols[(i + Math.floor(p.tone * 4)) % 4];
      ctx.beginPath(); ctx.arc(x + sway * 0.4, -11, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (p.kind === 'reed') {
    ctx.strokeStyle = '#4d8a5a'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 6, 6);
      ctx.quadraticCurveTo(i * 6 + sway, -18, i * 8 + sway * 1.6, -34 - Math.abs(i) * -4); ctx.stroke();
    }
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-3, -40, 6, 14);
  } else if (p.kind === 'cactus') {
    ctx.fillStyle = 'rgba(0,0,0,.15)';
    ctx.beginPath(); ctx.ellipse(7, 6, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3f8a52'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -38); ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-18, -18); ctx.lineTo(-18, -32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(18, -26); ctx.lineTo(18, -40); ctx.stroke();
    ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(0, -44, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBuilding(ctx, b) {
  ctx.save(); ctx.translate(b.x, b.y);
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  roundRect(ctx, 8, 12, b.w, b.h, 8); ctx.fill();
  ctx.fillStyle = b.wall; roundRect(ctx, 0, 18, b.w, b.h - 12, 6); ctx.fill();
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(-10, 26); ctx.lineTo(b.w / 2, -26); ctx.lineTo(b.w + 10, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.beginPath(); ctx.moveTo(b.w / 2, -26); ctx.lineTo(b.w + 10, 26); ctx.lineTo(b.w / 2, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4630'; roundRect(ctx, b.w / 2 - 11, b.h - 34, 22, 34, 8); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  roundRect(ctx, 14, 36, 18, 18, 3); ctx.fill();
  roundRect(ctx, b.w - 32, 36, 18, 18, 3); ctx.fill();
  if (b.label) {
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(30,42,54,.85)';
    const w = ctx.measureText(b.label).width + 18;
    roundRect(ctx, b.w / 2 - w / 2, b.h + 4, w, 22, 11); ctx.fill();
    ctx.fillStyle = '#f3e5c3'; ctx.fillText(b.label, b.w / 2, b.h + 20);
  }
  ctx.restore();
}

export function drawLandmark(ctx, l, t, discovered) {
  ctx.save(); ctx.translate(l.x, l.y);
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath(); ctx.ellipse(10, 14, 62, 20, 0, 0, Math.PI * 2); ctx.fill();
  if (l.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4ead2' : '#c94f4f';
      const w = 54 - i * 6;
      ctx.fillRect(-w / 2, -i * 34 - 34, w, 34);
    }
    ctx.fillStyle = '#33475b'; ctx.fillRect(-24, -196, 48, 28);
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(0, -182, 13, 0, Math.PI * 2); ctx.fill();
    const beam = ctx.createLinearGradient(0, -182, 330, -120);
    beam.addColorStop(0, 'rgba(255,217,122,.5)'); beam.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -182); ctx.lineTo(340, -230 + Math.sin(t * 0.5) * 30);
    ctx.lineTo(340, -110 + Math.sin(t * 0.5) * 30); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'windmill') {
    ctx.fillStyle = '#efe3cf';
    ctx.beginPath(); ctx.moveTo(-42, 20); ctx.lineTo(-24, -120); ctx.lineTo(24, -120); ctx.lineTo(42, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b5542d';
    ctx.beginPath(); ctx.moveTo(-34, -116); ctx.lineTo(0, -158); ctx.lineTo(34, -116); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -128); ctx.rotate(t * 0.45);
    ctx.fillStyle = '#f6e8c8'; ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -96); ctx.lineTo(38, -96); ctx.lineTo(10, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#6b4630'; roundRect(ctx, -12, -34, 24, 54, 9); ctx.fill();
  } else if (l.kind === 'observatory') {
    ctx.fillStyle = '#dfe6ee'; roundRect(ctx, -66, -70, 132, 92, 10); ctx.fill();
    ctx.fillStyle = '#5b6f8c';
    ctx.beginPath(); ctx.arc(0, -70, 68, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#33475b'; ctx.fillRect(-8, -142, 16, 76);
    ctx.save(); ctx.rotate(-0.6);
    ctx.fillStyle = '#c98a2b'; roundRect(ctx, 6, -168, 92, 20, 9); ctx.fill();
    ctx.fillStyle = '#7fd0dd'; ctx.beginPath(); ctx.arc(98, -158, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    [-42, 0, 42].forEach(x => { roundRect(ctx, x - 10, -38, 20, 24, 4); ctx.fill(); });
  } else if (l.kind === 'shrine') {
    ctx.fillStyle = '#8a97a3';
    ctx.fillRect(-58, -86, 16, 108); ctx.fillRect(42, -86, 16, 108);
    ctx.fillStyle = '#c94f4f'; roundRect(ctx, -78, -112, 156, 24, 8); ctx.fill();
    roundRect(ctx, -64, -70, 128, 14, 6); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(0, -34, 17 + Math.sin(t * 3) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,122,.3)'; ctx.beginPath(); ctx.arc(0, -34, 34, 0, Math.PI * 2); ctx.fill();
  } else if (l.kind === 'ruin') {
    ctx.fillStyle = '#7e8a90';
    ctx.fillRect(-52, -96, 104, 116);
    ctx.fillStyle = '#97a5ab'; ctx.fillRect(-52, -96, 104, 20);
    ctx.fillStyle = '#5d6a70';
    ctx.beginPath(); ctx.moveTo(-62, -96); ctx.lineTo(0, -150); ctx.lineTo(62, -96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33475b'; roundRect(ctx, -26, -78, 52, 62, 24); ctx.fill();
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath(); ctx.moveTo(-22, -34); ctx.quadraticCurveTo(0, -82, 22, -34);
    ctx.lineTo(28, -22); ctx.lineTo(-28, -22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(0, -18, 7, 0, Math.PI * 2); ctx.fill();
  } else if (l.kind === 'arch') {
    ctx.strokeStyle = '#b56a3a'; ctx.lineWidth = 44; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 26, 96, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    ctx.strokeStyle = '#d18a52'; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(0, 26, 96, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = '#8a4f2a';
    ctx.fillRect(-128, -6, 52, 44); ctx.fillRect(76, -6, 52, 44);
  } else if (l.kind === 'hearttree') {
    ctx.fillStyle = '#5d4028';
    ctx.beginPath(); ctx.moveTo(-22, 24); ctx.quadraticCurveTo(-12, -70, -34, -118);
    ctx.lineTo(-12, -122); ctx.quadraticCurveTo(0, -80, 10, -124); ctx.lineTo(34, -116);
    ctx.quadraticCurveTo(14, -66, 24, 24); ctx.closePath(); ctx.fill();
    const cols = ['#2e6b3e', '#3f8a4a', '#55a85e', '#79c25e'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc((i - 1.5) * 44, -138 - (i % 2) * 30, 58 - i * 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#ffd97a';
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4 + t * 0.4;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 74, -140 + Math.sin(a) * 44, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (l.kind === 'harbor') {
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-120, 8, 240, 20);
    for (let x = -110; x <= 110; x += 36) ctx.fillRect(x, 24, 10, 34);
    // Two moored sailboats.
    for (const [bx, sail] of [[-72, '#f6e8c8'], [66, '#ffb3a0']]) {
      ctx.fillStyle = '#6b4630';
      ctx.beginPath(); ctx.moveTo(bx - 42, 44); ctx.lineTo(bx + 42, 44); ctx.lineTo(bx + 26, 66); ctx.lineTo(bx - 26, 66); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, 44); ctx.lineTo(bx, -62); ctx.stroke();
      ctx.fillStyle = sail;
      ctx.beginPath(); ctx.moveTo(bx + 4, -58); ctx.lineTo(bx + 4, 38); ctx.lineTo(bx + 48, 38); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === 'town') {
    ctx.fillStyle = '#c9a86a'; ctx.beginPath(); ctx.ellipse(0, 26, 96, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7e8a90'; ctx.fillRect(-10, -96, 20, 122);
    ctx.fillStyle = '#e8b84b'; ctx.beginPath(); ctx.arc(0, -112, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33475b'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✦', 0, -103);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.fillStyle = ['#c94f4f', '#2e7d6b', '#c98a2b'][i % 3];
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 76, 8 + Math.sin(a) * 20);
      ctx.lineTo(Math.cos(a) * 76 - 24, 34 + Math.sin(a) * 20);
      ctx.lineTo(Math.cos(a) * 76 + 24, 34 + Math.sin(a) * 20); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === 'boardwalk') {
    ctx.fillStyle = '#a87c4c';
    for (let i = -4; i <= 4; i++) ctx.fillRect(i * 34 - 15, -12 + Math.abs(i) * 3, 30, 58);
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-160, 40, 320, 10);
    for (const x of [-130, 0, 130]) {
      ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, -64); ctx.stroke();
      ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x, -72, 10, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  // Name plate: readable in a screenshot, so the map and the world agree.
  ctx.save();
  ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  const label = `${discovered ? '✦ ' : ''}${l.name}`;
  const w = ctx.measureText(label).width + 26;
  ctx.fillStyle = 'rgba(22,36,50,.82)';
  roundRect(ctx, l.x - w / 2, l.y + 34, w, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(243,229,195,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f7ecd2'; ctx.fillText(label, l.x, l.y + 55);
  ctx.restore();
}

export function drawAllBuildings(ctx, cam, view) {
  for (const b of BUILDINGS) {
    if (b.x + b.w < cam.x - 60 || b.x > cam.x + view.w + 60) continue;
    if (b.y + b.h < cam.y - 80 || b.y > cam.y + view.h + 60) continue;
    drawBuilding(ctx, b);
  }
}

export function visibleLandmarks(cam, view) {
  return LANDMARKS.filter(l =>
    l.x > cam.x - 260 && l.x < cam.x + view.w + 260 &&
    l.y > cam.y - 300 && l.y < cam.y + view.h + 160);
}
