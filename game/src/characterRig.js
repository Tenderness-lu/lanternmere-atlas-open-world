// characterRig.js — the walker, the villagers, the frost-and-moss slimes,
// and the brass rovers. Everything is drawn from primitives with a walk
// cycle, so the character reads at screenshot size: teal cloak, cream
// scarf, and a lantern that is also the player's only weapon.

export function drawHero(ctx, hero, t) {
  const bob = hero.moving ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 2) * 1.2;
  const swing = hero.swing > 0 ? Math.sin((0.28 - hero.swing) / 0.28 * Math.PI) : 0;
  ctx.save(); ctx.translate(hero.x, hero.y);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(0, 6, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Lantern glow first, so it halos the cloak at dusk.
  const glow = ctx.createRadialGradient(26, -26 - bob, 4, 26, -26 - bob, 86);
  glow.addColorStop(0, 'rgba(255,217,122,.55)'); glow.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(26, -26 - bob, 86, 0, Math.PI * 2); ctx.fill();
  // Boots stepping in opposite phase.
  ctx.fillStyle = '#5d4028';
  const step = hero.moving ? Math.sin(t * 11) * 10 : 0;
  ctx.beginPath(); ctx.ellipse(-9, 2 + step * 0.35, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 2 - step * 0.35, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak: a teal bell shape that flares when sprinting.
  const flare = hero.sprinting && hero.moving ? 8 : 0;
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath();
  ctx.moveTo(-20 - flare, 4 - bob);
  ctx.quadraticCurveTo(-24, -44 - bob, 0, -52 - bob);
  ctx.quadraticCurveTo(24, -44 - bob, 20 + flare, 4 - bob);
  ctx.quadraticCurveTo(0, -6 - bob, -20 - flare, 4 - bob);
  ctx.fill();
  ctx.fillStyle = '#2a968c';
  ctx.beginPath();
  ctx.moveTo(-13, 0 - bob);
  ctx.quadraticCurveTo(-15, -40 - bob, 0, -47 - bob);
  ctx.quadraticCurveTo(15, -40 - bob, 13, 0 - bob);
  ctx.quadraticCurveTo(0, -8 - bob, -13, 0 - bob);
  ctx.fill();
  // Belt, satchel, scarf.
  ctx.fillStyle = '#8a6238'; ctx.fillRect(-15, -22 - bob, 30, 6);
  ctx.fillStyle = '#c98a2b'; ctx.fillRect(9, -20 - bob, 13, 15);
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.ellipse(0, -50 - bob, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -48 - bob);
  ctx.quadraticCurveTo(30 + Math.sin(t * 5) * 4, -38 - bob, 24, -22 - bob);
  ctx.lineTo(12, -26 - bob); ctx.closePath(); ctx.fill();
  // Head and hair, facing the walk direction.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -64 - bob, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b3a2a';
  ctx.beginPath(); ctx.arc(0, -70 - bob, 14.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-13, -56 - bob, 5, 12, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26313d';
  const fx = Math.cos(hero.facing) * 4, fy = Math.sin(hero.facing) * 2;
  ctx.beginPath(); ctx.arc(-5 + fx, -63 - bob + fy, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6 + fx, -63 - bob + fy, 2.1, 0, Math.PI * 2); ctx.fill();
  // Arm + lantern; a swing sweeps a bright arc that slimes respect.
  const armA = -0.5 + swing * 1.9;
  const lx = 18 + Math.cos(armA) * 22, ly = -34 - bob + Math.sin(armA) * 22;
  ctx.strokeStyle = '#1f7a72'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(13, -40 - bob); ctx.lineTo(lx, ly); ctx.stroke();
  if (swing > 0.05) {
    ctx.strokeStyle = `rgba(255,217,122,${0.75 * swing})`; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -34 - bob, 58, hero.facing - 1.1, hero.facing + 0.7); ctx.stroke();
  }
  ctx.fillStyle = '#33475b'; ctx.fillRect(lx - 8, ly - 12, 16, 22);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(lx - 5, ly - 8, 10, 14);
  ctx.strokeStyle = '#33475b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(lx, ly - 14, 7, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

export function drawVillager(ctx, v, t, near) {
  const bob = Math.sin(t * 2.2 + v.x) * 1.6;
  ctx.save(); ctx.translate(v.x, v.y);
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(0, 5, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = v.color;
  ctx.beginPath();
  ctx.moveTo(-17, 3 - bob);
  ctx.quadraticCurveTo(-19, -40 - bob, 0, -47 - bob);
  ctx.quadraticCurveTo(19, -40 - bob, 17, 3 - bob);
  ctx.quadraticCurveTo(0, -5 - bob, -17, 3 - bob);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath(); ctx.ellipse(0, -45 - bob, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eebd93';
  ctx.beginPath(); ctx.arc(0, -58 - bob, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c22';
  ctx.beginPath(); ctx.arc(0, -64 - bob, 13, Math.PI, 0); ctx.fill();
  ctx.fillRect(-13, -66 - bob, 26, 5);
  ctx.fillStyle = '#26313d';
  ctx.beginPath(); ctx.arc(-4.5, -57 - bob, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5.5, -57 - bob, 1.9, 0, Math.PI * 2); ctx.fill();
  if (near) {
    const bounce = Math.abs(Math.sin(t * 4)) * 6;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(0, -92 - bounce, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33475b'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', 0, -86 - bounce);
  }
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(v.name).width + 16;
  ctx.fillStyle = 'rgba(22,36,50,.78)';
  ctx.beginPath(); ctx.roundRect(-w / 2, 12, w, 21, 10); ctx.fill();
  ctx.fillStyle = '#f7ecd2'; ctx.fillText(v.name, 0, 27);
  ctx.restore();
}

export function drawSlime(ctx, s, t) {
  const squash = 1 + Math.sin(t * 7 + s.seed) * 0.13;
  ctx.save(); ctx.translate(s.x, s.y); ctx.scale(2 - squash > 1.13 ? 1.13 : 2 - squash, squash);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(0, 5, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createRadialGradient(-8, -26, 6, 0, -14, 36);
  body.addColorStop(0, s.kind === 'frost' ? '#dff4ff' : '#b7e6a2');
  body.addColorStop(1, s.kind === 'frost' ? '#6fb7d9' : '#4d9440');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.quadraticCurveTo(-28, -30, 0, -36);
  ctx.quadraticCurveTo(28, -30, 26, 4);
  ctx.quadraticCurveTo(0, -4, -26, 4);
  ctx.fill();
  ctx.fillStyle = '#26313d';
  ctx.beginPath(); ctx.arc(-8, -18, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -18, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#26313d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -11, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,170,.65)';
  ctx.beginPath(); ctx.ellipse(-16, -11, 5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(17, -11, 5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  if (s.kind === 'frost') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(0, -52); ctx.lineTo(7, -34); ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(4, -48, 12, -50); ctx.stroke();
    ctx.fillStyle = '#79c25e';
    ctx.beginPath(); ctx.ellipse(15, -50, 8, 4.4, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (s.hp < s.maxHp) {
    ctx.fillStyle = 'rgba(22,36,50,.75)'; ctx.fillRect(s.x - 24, s.y - 62, 48, 7);
    ctx.fillStyle = '#ff8fab'; ctx.fillRect(s.x - 22, s.y - 60, 44 * (s.hp / s.maxHp), 3.4);
  }
}

export function drawRover(ctx, rover, t, occupied) {
  ctx.save(); ctx.translate(rover.x, rover.y); ctx.rotate(rover.angle);
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(4, 10, 58, 26, 0, 0, Math.PI * 2); ctx.fill();
  // Wheels with brass hubs; they spin only while driven.
  const spin = occupied ? t * 9 : 0;
  for (const [wx, wy] of [[-36, -24], [36, -24], [-36, 24], [36, 24]]) {
    ctx.fillStyle = '#2b2f36';
    ctx.beginPath(); ctx.arc(wx, wy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const a = spin + (i * Math.PI * 2) / 3;
      ctx.beginPath(); ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * 12, wy + Math.sin(a) * 12); ctx.stroke();
    }
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath(); ctx.arc(wx, wy, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  // Hull: a little brass boat on wheels, sail folded like a fin.
  const hull = ctx.createLinearGradient(-58, 0, 62, 0);
  hull.addColorStop(0, rover.color); hull.addColorStop(0.6, '#e8b84b'); hull.addColorStop(1, rover.color);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-58, -20); ctx.lineTo(34, -24); ctx.quadraticCurveTo(66, -10, 70, 0);
  ctx.quadraticCurveTo(66, 12, 34, 24); ctx.lineTo(-58, 20);
  ctx.quadraticCurveTo(-68, 0, -58, -20); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,20,.65)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath(); ctx.moveTo(-44, -18); ctx.lineTo(-6, -46); ctx.lineTo(2, -16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3; ctx.stroke();
  // Bench and lantern mast.
  ctx.fillStyle = '#6b4630'; ctx.beginPath(); ctx.roundRect(-34, -15, 42, 30, 8); ctx.fill();
  ctx.fillStyle = '#8a6238'; ctx.beginPath(); ctx.roundRect(-30, -11, 34, 22, 6); ctx.fill();
  ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(44, -34); ctx.stroke();
  const flicker = 1 + Math.sin(t * 9 + rover.x) * 0.12;
  ctx.fillStyle = 'rgba(255,217,122,.4)';
  ctx.beginPath(); ctx.arc(44, -40, 20 * flicker, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(44, -40, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33475b'; ctx.fillRect(38, -52, 12, 5);
  if (occupied) {
    // Driver silhouette over the bench: cloak, scarf, hands on the tiller.
    ctx.fillStyle = '#1f7a72';
    ctx.beginPath(); ctx.ellipse(-14, -4, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3e5c3';
    ctx.beginPath(); ctx.ellipse(-14, -16, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(-14, -27, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b3a2a';
    ctx.beginPath(); ctx.arc(-15, -32, 11.5, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
    ctx.strokeStyle = '#1f7a72'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(16, -4); ctx.stroke();
  }
  ctx.restore();
}
