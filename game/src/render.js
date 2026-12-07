// The Last Light — the canvas renderer. Every background, character and
// icon is drawn here in code; the game loads no images, no fonts and no
// network at all. Logical field 1280x720, letterboxed by main.js.

import { VIEW_W, VIEW_H, BAR_H, MSG_H, COLORS, ITEMS, ITEM_ORDER } from './config.js';
import { hotspotsFor, roomName } from './world.js';
import { makeRain, makeStars } from './random.js';

const FLOOR_Y = 560;

export function createScene(seed) {
  return {
    rain: makeRain(seed, 70, 0, MSG_H, VIEW_W, 560 - MSG_H),
    windowRain: makeRain(seed + 31, 24, 0, 0, 170, 200),
    stars: makeStars(seed, 90, 0, MSG_H, VIEW_W, 420 - MSG_H),
  };
}

// ---- small drawing helpers ------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, maxW) {
  const words = str.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function planks(ctx, x, y, w, h, base, seam, vertical) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const step = 64;
  if (vertical) {
    for (let px = x + step; px < x + w; px += step) {
      ctx.moveTo(px, y);
      ctx.lineTo(px, y + h);
    }
  } else {
    for (let py = y + step; py < y + h; py += step) {
      ctx.moveTo(x, py);
      ctx.lineTo(x + w, py);
    }
  }
  ctx.stroke();
}

function drawRain(ctx, drops, x0, y0, w, h, time, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of drops) {
    const span = h + 40;
    const yy = y0 - 20 + ((d.y - y0 + 20 + time * d.speed) % span);
    const xx = x0 + d.x - (yy - y0) * d.slant * 0.2;
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx - d.len * d.slant, yy + d.len);
  }
  ctx.stroke();
}

function drawWindow(ctx, x, y, w, h, scene, time, lit) {
  ctx.fillStyle = '#0d1b2e';
  ctx.fillRect(x, y, w, h);
  // distant ship light
  ctx.fillStyle = lit ? '#ffe9a8' : '#c8d8e8';
  ctx.beginPath();
  ctx.arc(x + w * 0.62, y + h * 0.68, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fa8c0';
  ctx.fillRect(x + w * 0.55, y + h * 0.72, 26, 5);
  drawRain(ctx, scene.windowRain, x, y, w, h, time, 'rgba(180,200,220,0.45)');
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// ---- characters -----------------------------------------------------------

function drawPip(ctx, x, y, s) {
  // Pip, the apprentice: cap, freckled face, green coat, boots.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f5a36'; // coat
  rr(ctx, -16, -58, 32, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#2c2118'; // boots
  ctx.fillRect(-16, 2, 12, 12);
  ctx.fillRect(4, 2, 12, 12);
  ctx.fillStyle = '#e8b98a'; // face
  ctx.beginPath();
  ctx.arc(0, -72, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21'; // hair fringe
  ctx.fillRect(-15, -84, 30, 7);
  ctx.fillStyle = '#3f5a36'; // cap
  ctx.beginPath();
  ctx.arc(0, -80, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-15, -82, 34, 5);
  ctx.fillStyle = '#1c2433'; // eyes
  ctx.fillRect(-8, -74, 3, 4);
  ctx.fillRect(5, -74, 3, 4);
  ctx.fillStyle = '#c96a4a'; // nose
  ctx.fillRect(-1, -70, 3, 4);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2;
  ctx.beginPath(); // arm holding nothing, waving at the storm
  ctx.moveTo(14, -50);
  ctx.lineTo(26, -66);
  ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, x, y, s, fed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fed ? '#6b5a49' : '#4a4238';
  if (fed) {
    // lying down, content
    ctx.beginPath();
    ctx.ellipse(0, -8, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(30, -18, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // ears
    ctx.moveTo(20, -28);
    ctx.lineTo(24, -38);
    ctx.lineTo(29, -28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(32, -29);
    ctx.lineTo(36, -39);
    ctx.lineTo(41, -29);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a4238';
    ctx.lineWidth = 3;
    ctx.beginPath(); // tail curled around
    ctx.arc(-28, -6, 14, Math.PI * 0.6, Math.PI * 1.7);
    ctx.stroke();
  } else {
    // sitting up, guarding
    ctx.beginPath();
    ctx.ellipse(0, -16, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -48, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // ears
    ctx.moveTo(-12, -58);
    ctx.lineTo(-9, -70);
    ctx.lineTo(-3, -58);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(3, -58);
    ctx.lineTo(9, -70);
    ctx.lineTo(12, -58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a4238';
    ctx.lineWidth = 4;
    ctx.beginPath(); // tail curled around paws
    ctx.arc(18, -4, 16, -Math.PI * 0.4, Math.PI * 0.9);
    ctx.stroke();
    ctx.fillStyle = '#e8b93c'; // eyes
    ctx.fillRect(-7, -50, 3, 3);
    ctx.fillRect(4, -50, 3, 3);
  }
  ctx.restore();
}

function drawBram(ctx, x, y, s, pipeLit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#31435c'; // oilskin coat
  rr(ctx, -24, -120, 48, 128, 10);
  ctx.fill();
  ctx.fillStyle = '#2c2118'; // boots
  ctx.fillRect(-24, 6, 16, 12);
  ctx.fillRect(8, 6, 16, 12);
  ctx.fillStyle = '#e8b98a'; // face
  ctx.beginPath();
  ctx.arc(0, -138, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da'; // white beard
  ctx.beginPath();
  ctx.moveTo(-14, -132);
  ctx.quadraticCurveTo(0, -96, 14, -132);
  ctx.quadraticCurveTo(0, -122, -14, -132);
  ctx.fill();
  ctx.fillStyle = '#5a4632'; // hat
  ctx.beginPath();
  ctx.arc(0, -150, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-20, -152, 40, 6);
  ctx.fillStyle = '#1c2433'; // eyes
  ctx.fillRect(-9, -142, 3, 4);
  ctx.fillRect(6, -142, 3, 4);
  ctx.strokeStyle = '#4a2c14'; // pipe
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, -126);
  ctx.lineTo(26, -120);
  ctx.stroke();
  if (pipeLit) {
    ctx.strokeStyle = 'rgba(220,225,235,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, -124);
    ctx.quadraticCurveTo(34, -140, 28, -154);
    ctx.quadraticCurveTo(36, -166, 30, -178);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGull(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-8, -12, 0, 0);
  ctx.quadraticCurveTo(8, -12, 22, 0);
  ctx.stroke();
  ctx.restore();
}

// ---- item icons -----------------------------------------------------------

export function drawItemIcon(ctx, id, x, y, size) {
  const u = size / 48;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  switch (id) {
    case 'oil':
      ctx.fillStyle = '#e8b93c';
      rr(ctx, 6, 14, 26, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#b98a24';
      ctx.fillRect(28, 8, 14, 8); // spout
      ctx.beginPath();
      ctx.moveTo(40, 8);
      ctx.lineTo(46, 2);
      ctx.lineTo(46, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a6a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(19, 12, 9, Math.PI, 0);
      ctx.stroke();
      break;
    case 'matches':
      ctx.fillStyle = '#b03a2e';
      rr(ctx, 4, 16, 40, 24, 3);
      ctx.fill();
      ctx.fillStyle = '#f2e7c9';
      ctx.fillRect(8, 22, 32, 4);
      ctx.fillRect(8, 30, 32, 4);
      ctx.fillStyle = '#e8b93c';
      ctx.fillRect(10, 12, 4, 8);
      ctx.fillRect(20, 12, 4, 8);
      ctx.fillRect(30, 12, 4, 8);
      break;
    case 'fish':
      ctx.fillStyle = '#7fa8c9';
      ctx.beginPath();
      ctx.ellipse(22, 26, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(38, 26);
      ctx.lineTo(48, 16);
      ctx.lineTo(48, 36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1c2433';
      ctx.beginPath();
      ctx.arc(12, 24, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5d7d99';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 18);
      ctx.lineTo(20, 34);
      ctx.moveTo(26, 18);
      ctx.lineTo(26, 34);
      ctx.stroke();
      break;
    case 'key':
      ctx.strokeStyle = '#e8b93c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(14, 16, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(21, 22);
      ctx.lineTo(40, 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(34, 34);
      ctx.lineTo(40, 28);
      ctx.moveTo(39, 39);
      ctx.lineTo(44, 34);
      ctx.stroke();
      break;
    case 'cloth':
      ctx.fillStyle = '#eef2f5';
      rr(ctx, 6, 14, 36, 24, 4);
      ctx.fill();
      ctx.strokeStyle = '#b9c4cc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 24);
      ctx.lineTo(42, 24);
      ctx.moveTo(6, 30);
      ctx.lineTo(42, 30);
      ctx.stroke();
      ctx.fillStyle = '#c8d4dd';
      rr(ctx, 10, 34, 28, 6, 3);
      ctx.fill();
      break;
    case 'crank':
      ctx.strokeStyle = '#c9a13a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(16, 16, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(24, 22);
      ctx.lineTo(38, 38);
      ctx.stroke();
      ctx.fillStyle = '#8a6a1a';
      ctx.beginPath();
      ctx.arc(40, 40, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      break;
  }
  ctx.restore();
}

// ---- rooms ---------------------------------------------------------------

function drawCottage(ctx, state, scene, time) {
  planks(ctx, 0, MSG_H, VIEW_W, FLOOR_Y - MSG_H, COLORS.wallWood, '#2e2013', true);
  planks(ctx, 0, FLOOR_Y, VIEW_W, VIEW_H - BAR_H - FLOOR_Y, COLORS.floorWood, '#3a2a1d', false);
  drawWindow(ctx, 90, 110, 170, 200, scene, time, false);
  // shelf with matches
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(300, 205, 140, 10);
  if (!state.taken.matches) {
    drawItemIcon(ctx, 'matches', 330, 150, 56);
  }
  drawPip(ctx, 405, 555, 1.15);
  // table with the oil can
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(470, 500, 260, 16);
  ctx.fillRect(490, 516, 14, 44);
  ctx.fillRect(696, 516, 14, 44);
  if (!state.taken.oil) {
    drawItemIcon(ctx, 'oil', 560, 440, 72);
  }
  // cupboard with the fish
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(790, 190, 130, 270);
  ctx.strokeStyle = '#3a2a1d';
  ctx.lineWidth = 3;
  ctx.strokeRect(790, 190, 130, 270);
  ctx.beginPath();
  ctx.moveTo(855, 190);
  ctx.lineTo(855, 460);
  ctx.stroke();
  if (!state.taken.fish) {
    drawItemIcon(ctx, 'fish', 800, 300, 48);
  }
  // chair with the cloth
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(960, 470, 130, 14);
  ctx.fillRect(968, 484, 12, 60);
  ctx.fillRect(1070, 484, 12, 60);
  ctx.fillRect(960, 400, 12, 84);
  if (!state.taken.cloth) {
    drawItemIcon(ctx, 'cloth', 985, 430, 64);
  }
  // stair door, right wall
  const f = state.flags;
  ctx.fillStyle = f.doorOiled ? '#7a5230' : '#4a3520';
  ctx.fillRect(1150, 150, 110, 410);
  ctx.strokeStyle = f.doorOiled ? '#c9a13a' : '#6b4a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(1150, 150, 110, 410);
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath();
  ctx.arc(1240, 360, 6, 0, Math.PI * 2);
  ctx.fill();
  // the cat, guarding the door
  drawCat(ctx, 1115, 545, 1.0, f.catFed);
  if (f.catFed && !f.keyTaken) {
    drawItemIcon(ctx, 'key', 1080, 540, 36);
  }
}

function drawStairs(ctx, state, scene, time) {
  planks(ctx, 0, MSG_H, VIEW_W, FLOOR_Y - MSG_H, COLORS.stone, '#232a36', false);
  planks(ctx, 0, FLOOR_Y, VIEW_W, VIEW_H - BAR_H - FLOOR_Y, COLORS.stoneDark, '#1d232e', false);
  drawWindow(ctx, 560, 120, 180, 210, scene, time, state.flags.lanternLit);
  // the staircase, climbing to the right
  ctx.fillStyle = '#4a5266';
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const x = 380 + i * 74;
    const y = 520 - i * 26;
    ctx.fillRect(x, y, 74, 560 - y);
  }
  ctx.strokeStyle = '#232a36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(380, 520);
  ctx.lineTo(380 + steps * 74, 520 - steps * 26);
  ctx.stroke();
  // wall lantern
  const lit = state.flags.lanternLit;
  ctx.fillStyle = '#2c3340';
  ctx.fillRect(205, 140, 40, 70);
  ctx.fillStyle = lit ? '#ffd76a' : '#3c4454';
  ctx.fillRect(212, 150, 26, 44);
  if (lit) {
    const glow = ctx.createRadialGradient(225, 172, 6, 225, 172, 130);
    glow.addColorStop(0, 'rgba(255,205,90,0.5)');
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(225, 172, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1d2739';
  rr(ctx, 40, 560, 140, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#3d4a63';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '\u2193 down', 110, 595, 'bold 24px Georgia, serif', COLORS.cream, 'center');
}

function drawLampRoom(ctx, state, scene, time) {
  const f = state.flags;
  planks(ctx, 0, MSG_H, VIEW_W, FLOOR_Y - MSG_H, '#2e3a4e', '#222c3c', false);
  planks(ctx, 0, FLOOR_Y, VIEW_W, VIEW_H - BAR_H - FLOOR_Y, '#232c3d', '#1a2230', false);
  // painting of a ship
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(90, 110, 150, 180);
  ctx.fillStyle = '#16324a';
  ctx.fillRect(100, 120, 130, 160);
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(130, 250);
  ctx.lineTo(200, 250);
  ctx.lineTo(190, 235);
  ctx.lineTo(140, 235);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(163, 190, 4, 50);
  // logbook on a small table
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(130, 480, 150, 12);
  ctx.fillRect(140, 492, 10, 40);
  ctx.fillRect(260, 492, 10, 40);
  ctx.fillStyle = '#f2e7c9';
  ctx.fillRect(150, 448, 110, 34);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 460);
  ctx.lineTo(250, 460);
  ctx.moveTo(160, 470);
  ctx.lineTo(240, 470);
  ctx.stroke();
  // the great lens
  const cx = 640;
  const cy = 240;
  const r = 150;
  if (f.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255,210,90,0.75)');
    glow.addColorStop(1, 'rgba(255,210,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 320, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // beam to the right
    ctx.fillStyle = 'rgba(255,220,120,0.35)';
    ctx.beginPath();
    ctx.moveTo(cx + r - 20, cy - 40);
    ctx.lineTo(VIEW_W, cy - 130);
    ctx.lineTo(VIEW_W, cy + 130);
    ctx.lineTo(cx + r - 20, cy + 40);
    ctx.closePath();
    ctx.fill();
  } else if (f.lensClean) {
    ctx.fillStyle = COLORS.lensClean;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = COLORS.lensDirty;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#46545c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 100, cy - 60);
    ctx.lineTo(cx + 60, cy + 90);
    ctx.moveTo(cx - 40, cy - 110);
    ctx.lineTo(cx + 110, cy + 40);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3d4a63';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (const rr2 of [50, 100]) {
    ctx.beginPath();
    ctx.arc(cx, cy, rr2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // the lamp below the lens
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(600, 390, 80, 26);
  ctx.fillStyle = '#6b4a2e';
  rr(ctx, 540, 416, 200, 124, 10);
  ctx.fill();
  text(ctx, f.lampOiled ? 'full' : 'empty', 640, 480, '22px Georgia, serif', COLORS.cream, 'center');
  if (f.lampLit) {
    ctx.fillStyle = COLORS.flame;
    ctx.beginPath();
    ctx.moveTo(640, 380);
    ctx.quadraticCurveTo(624, 356, 640, 340);
    ctx.quadraticCurveTo(656, 356, 640, 380);
    ctx.fill();
  }
  // the winder
  ctx.fillStyle = '#4a5266';
  rr(ctx, 950, 330, 150, 220, 10);
  ctx.fill();
  ctx.strokeStyle = '#232a36';
  ctx.lineWidth = 3;
  ctx.strokeRect(950, 330, 150, 220);
  if (f.crankOn) {
    drawItemIcon(ctx, 'crank', 985, 360, 80);
    text(ctx, f.crankWound ? 'wound \u2713' : 'fitted', 1025, 500, '20px Georgia, serif', f.crankWound ? '#9fd68a' : COLORS.cream, 'center');
  } else {
    text(ctx, 'no crank', 1025, 440, '20px Georgia, serif', '#8a94a6', 'center');
  }
  // cliff door, right edge
  ctx.fillStyle = '#3a2a1d';
  ctx.fillRect(1150, 200, 110, 360);
  ctx.strokeStyle = '#6b4a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(1150, 200, 110, 360);
  ctx.fillStyle = '#9fc4e0';
  ctx.fillRect(1162, 212, 86, 120);
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath();
  ctx.arc(1170, 380, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2739';
  rr(ctx, 40, 560, 140, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#3d4a63';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '\u2193 down', 110, 595, 'bold 24px Georgia, serif', COLORS.cream, 'center');
}

function drawCliff(ctx, state, scene, time) {
  // night sky, stars, sea, rocks, lighthouse wall
  const sky = ctx.createLinearGradient(0, MSG_H, 0, 430);
  sky.addColorStop(0, '#0d1b2e');
  sky.addColorStop(1, '#1d2f4d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, MSG_H, VIEW_W, 430 - MSG_H);
  for (const s of scene.stars) {
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.8 + s.tw));
    ctx.fillStyle = '#e8eef5';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(1080, 130, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.arc(1070, 122, 8, 0, Math.PI * 2);
  ctx.arc(1090, 140, 6, 0, Math.PI * 2);
  ctx.fill();
  // sea
  ctx.fillStyle = COLORS.sea;
  ctx.fillRect(0, 420, VIEW_W, 204);
  ctx.strokeStyle = 'rgba(180,210,235,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 450 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) {
      const yy = y + Math.sin(x * 0.02 + time + i) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // rocks
  ctx.fillStyle = '#2c3340';
  ctx.beginPath();
  ctx.moveTo(700, 624);
  ctx.lineTo(760, 500);
  ctx.lineTo(840, 560);
  ctx.lineTo(900, 480);
  ctx.lineTo(980, 580);
  ctx.lineTo(1060, 520);
  ctx.lineTo(1140, 624);
  ctx.closePath();
  ctx.fill();
  // lighthouse wall and door back inside
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(0, MSG_H, 190, 624 - MSG_H);
  ctx.fillStyle = '#3a2a1d';
  ctx.fillRect(60, 250, 110, 310);
  ctx.strokeStyle = '#6b4a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 250, 110, 310);
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath();
  ctx.arc(150, 410, 6, 0, Math.PI * 2);
  ctx.fill();
  drawBram(ctx, 250, 555, 1.35, state.flags.crankGot);
  drawGull(ctx, 950, 170, 1.1);
  drawRain(ctx, scene.rain, 200, MSG_H, VIEW_W - 200, 500, time, 'rgba(180,200,220,0.35)');
}

// ---- chrome: message bar, inventory bar, title, end ----------------------

function drawMessageBar(ctx, state) {
  ctx.font = '20px Georgia, serif';
  const lines = wrap(ctx, state.message, 1070).slice(0, 2);
  const panelH = lines.length > 1 ? 68 : 42;
  ctx.fillStyle = COLORS.messageBg;
  rr(ctx, 16, 8, 1106, panelH, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, lines[0] || '', 32, 36, '20px Georgia, serif', COLORS.cream, 'left');
  if (lines[1]) text(ctx, lines[1], 32, 62, '20px Georgia, serif', COLORS.cream, 'left');
  // hint button
  const hovered = state.hover === '__hint';
  ctx.fillStyle = hovered ? '#3a2c14' : COLORS.hintBg;
  rr(ctx, 1140, 17, 120, 42, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, '? Hint', 1200, 46, 'bold 20px Georgia, serif', COLORS.gold, 'center');
}

function drawInventoryBar(ctx, state) {
  ctx.fillStyle = '#141b28';
  ctx.fillRect(0, VIEW_H - BAR_H, VIEW_W, BAR_H);
  ctx.fillStyle = '#232c3d';
  ctx.fillRect(0, VIEW_H - BAR_H, VIEW_W, 2);
  text(ctx, 'Inventory \u2014 click an item, then click where to use it', 24, VIEW_H - BAR_H + 22, '15px Georgia, serif', '#8a94a6', 'left');
  text(ctx, roomName(state), VIEW_W - 24, VIEW_H - BAR_H + 22, '15px Georgia, serif', '#8a94a6', 'right');
  ITEM_ORDER.forEach((id, i) => {
    const x = 24 + i * 132;
    const y = VIEW_H - BAR_H + 30;
    const w = 120;
    const h = 56;
    const owned = state.inv.includes(id);
    const selected = state.selected === id;
    const hovered = state.hover === `__inv_${id}`;
    ctx.fillStyle = selected ? '#3a2c14' : owned ? '#1d2739' : '#171e2b';
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.gold : hovered ? '#8a94a6' : '#2c3547';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (owned) {
      drawItemIcon(ctx, id, x + 8, y + 6, 40);
      text(ctx, ITEMS[id].name, x + 54, y + 34, '14px Georgia, serif', COLORS.cream, 'left');
    } else {
      text(ctx, '· · ·', x + w / 2, y + 36, '16px Georgia, serif', '#3d4a63', 'center');
    }
  });
}

function drawHover(ctx, state) {
  if (!state.hover || state.hover.startsWith('__')) return;
  const hot = hotspotsFor(state).find((h) => h.id === state.hover);
  if (!hot) return;
  const r = hot.rect;
  ctx.strokeStyle = 'rgba(232,185,60,0.9)';
  ctx.lineWidth = 3;
  rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
  ctx.stroke();
  ctx.font = 'bold 18px Georgia, serif';
  const labelW = ctx.measureText(hot.label).width + 20;
  const lx = Math.min(Math.max(r.x + r.w / 2 - labelW / 2, 8), VIEW_W - labelW - 8);
  const ly = Math.max(r.y - 34, MSG_H + 4);
  ctx.fillStyle = 'rgba(20,27,40,0.92)';
  rr(ctx, lx, ly, labelW, 28, 7);
  ctx.fill();
  text(ctx, hot.label, lx + labelW / 2, ly + 20, 'bold 18px Georgia, serif', COLORS.gold, 'center');
}

function drawTitle(ctx, state, scene, time) {
  drawCottage(ctx, { ...state, room: 'cottage' }, scene, time);
  ctx.fillStyle = 'rgba(8,12,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE LAST LIGHT', VIEW_W / 2, 210, 'bold 84px Georgia, serif', COLORS.gold, 'center');
  text(ctx, 'a point-and-click adventure', VIEW_W / 2, 258, 'italic 30px Georgia, serif', COLORS.cream, 'center');
  ctx.font = '22px Georgia, serif';
  const story = wrap(ctx, 'The lamp is out. A ship is on the rocks. The storm is getting worse. Search the cottage, climb the stairs, and light the lamp \u2014 oil her, polish her, wind her, light her.', 760);
  story.forEach((line, i) => text(ctx, line, VIEW_W / 2, 320 + i * 32, '22px Georgia, serif', COLORS.cream, 'center'));
  ctx.font = '20px Georgia, serif';
  const how = wrap(ctx, 'Click things to use them. Click an inventory item, then click something in the room to use it there. Stuck? Press Hint.', 720);
  how.forEach((line, i) => text(ctx, line, VIEW_W / 2, 440 + i * 30, '20px Georgia, serif', '#c8d0dc', 'center'));
  const pulse = 0.75 + 0.25 * Math.sin(time * 2.4);
  ctx.globalAlpha = pulse;
  text(ctx, '\u25b6  Click anywhere to start', VIEW_W / 2, 560, 'bold 34px Georgia, serif', COLORS.gold, 'center');
  ctx.globalAlpha = 1;
  if (state.best !== null) {
    text(ctx, `Best: ${state.best} moves`, VIEW_W / 2, 610, '18px Georgia, serif', '#8a94a6', 'center');
  }
}

function drawEnd(ctx, state, scene, time) {
  drawLampRoom(ctx, { ...state, room: 'lamp' }, scene, time);
  ctx.fillStyle = 'rgba(8,12,20,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE LIGHT IS LIT!', VIEW_W / 2, 220, 'bold 72px Georgia, serif', COLORS.gold, 'center');
  ctx.font = '22px Georgia, serif';
  const story = wrap(ctx, 'The beam sweeps out across the storm, and the ship turns away from the rocks, safe at last. Pip \u2014 you did it.', 760);
  story.forEach((line, i) => text(ctx, line, VIEW_W / 2, 300 + i * 32, '22px Georgia, serif', COLORS.cream, 'center'));
  text(ctx, `Finished in ${state.moves} moves.`, VIEW_W / 2, 400, '26px Georgia, serif', COLORS.cream, 'center');
  if (state.best !== null) {
    text(ctx, `Best: ${state.best} moves`, VIEW_W / 2, 438, '20px Georgia, serif', '#8a94a6', 'center');
  }
  const pulse = 0.75 + 0.25 * Math.sin(time * 2.4);
  ctx.globalAlpha = pulse;
  text(ctx, '\u25b6  Click anywhere to play again', VIEW_W / 2, 520, 'bold 30px Georgia, serif', COLORS.gold, 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'The Last Light \u2014 thank you for playing', VIEW_W / 2, 580, '18px Georgia, serif', '#8a94a6', 'center');
}

// ---- entry point -----------------------------------------------------------

export function drawGame(ctx, state, scene, time) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = COLORS.nightDeep;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state, scene, time);
    return;
  }
  if (state.screen === 'end') {
    drawEnd(ctx, state, scene, time);
    return;
  }
  switch (state.room) {
    case 'cottage':
      drawCottage(ctx, state, scene, time);
      break;
    case 'stairs':
      drawStairs(ctx, state, scene, time);
      break;
    case 'lamp':
      drawLampRoom(ctx, state, scene, time);
      break;
    case 'cliff':
      drawCliff(ctx, state, scene, time);
      break;
    default:
      break;
  }
  drawHover(ctx, state);
  drawMessageBar(ctx, state);
  drawInventoryBar(ctx, state);
}
