// scene.js — paints both scenes of The Saboteur's Night: the lamp room
// below and the open gallery above. Everything is drawn with gradients and
// shapes (no fetched images), in a cold storm-blue room against the warm
// brass and gold of the great lamp. The lamp is dark at first and burns
// gold when lit; Bram walks to whatever you click.

import { hotspotsFor } from './puzzle.js';

const W = 1280, H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

// Warm glow around a point; strength 0..1.
function glow(ctx, x, y, r, color, strength) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(strength)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// --- windows -------------------------------------------------------------

function drawPorthole(ctx, cx, cy, r, state, shipSide) {
  // Brass ring.
  ctx.fillStyle = '#8a6d1f';
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill();
  // Night sea.
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sea = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  sea.addColorStop(0, '#0e2438'); sea.addColorStop(0.55, '#12324a'); sea.addColorStop(1, '#0a1a28');
  ctx.fillStyle = sea; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Moonlit clouds.
  ctx.fillStyle = 'rgba(180,205,225,0.16)';
  ellipse(ctx, cx - r * 0.4, cy - r * 0.55, r * 0.55, r * 0.16);
  ellipse(ctx, cx + r * 0.35, cy - r * 0.7, r * 0.45, r * 0.13);
  // Waves.
  ctx.strokeStyle = 'rgba(150,190,215,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const wy = cy + r * (0.15 + i * 0.22);
    ctx.beginPath();
    for (let x = -r; x <= r; x += 8) {
      const yy = wy + Math.sin((x + state.t * 30 + i * 40) * 0.06) * 3;
      if (x === -r) ctx.moveTo(cx + x, yy); else ctx.lineTo(cx + x, yy);
    }
    ctx.stroke();
  }
  // The Meridian, seen from the right window, closing in as state.ship grows.
  if (shipSide) {
    const sx = cx - r * 0.75 + state.ship * r * 1.1;
    const sy = cy + r * 0.28;
    const s = 0.7 + state.ship * 0.5;
    ctx.fillStyle = '#05080d';
    ctx.beginPath();
    ctx.moveTo(sx - 34 * s, sy); ctx.lineTo(sx + 34 * s, sy); ctx.lineTo(sx + 26 * s, sy + 12 * s);
    ctx.lineTo(sx - 26 * s, sy + 12 * s); ctx.closePath(); ctx.fill();
    ctx.fillRect(sx - 6 * s, sy - 22 * s, 4 * s, 22 * s);
    ctx.fillRect(sx + 8 * s, sy - 16 * s, 3 * s, 16 * s);
    ctx.fillStyle = 'rgba(255, 217, 138, 0.9)';
    ctx.fillRect(sx - 20 * s, sy - 6 * s, 5 * s, 5 * s);
    ctx.fillRect(sx + 2 * s, sy - 6 * s, 5 * s, 5 * s);
    ctx.fillRect(sx + 16 * s, sy - 6 * s, 5 * s, 5 * s);
  }
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(200,225,245,0.4)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const rx = cx - r + ((i * 37 + state.t * 90) % (r * 2));
    const ry = cy - r + ((i * 53 + state.t * 160) % (r * 2));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke();
  }
  ctx.restore();
  // Glass shine.
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(cx, cy, r - 6, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke();
  // Crossbars.
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  // Bolts.
  ctx.fillStyle = '#c9a227';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 7), cy + Math.sin(a) * (r + 7), 3, 0, Math.PI * 2); ctx.fill();
  }
}

// --- the great lamp (room) -----------------------------------------------

function drawLamp(ctx, state) {
  const cx = 640, top = 118;
  const lit = state.lit;
  const flick = lit ? 0.9 + Math.sin(state.t * 7) * 0.05 + Math.sin(state.t * 13) * 0.05 : 0;
  // A warm primed glow once the lens is whole and the lamp is oiled.
  const primed = !lit && state.lensFitted && state.oiled;
  if (lit) {
    glow(ctx, cx, top + 92, 260, 'rgba(255,179,71,A)', 0.5 * flick);
    glow(ctx, cx, top + 92, 130, 'rgba(255,220,140,A)', 0.7 * flick);
  } else if (primed) {
    glow(ctx, cx, top + 92, 150, 'rgba(255,200,110,A)', 0.28);
  }
  // Pedestal.
  const ped = ctx.createLinearGradient(cx - 70, 0, cx + 70, 0);
  ped.addColorStop(0, '#5a4a28'); ped.addColorStop(0.5, '#a8892f'); ped.addColorStop(1, '#5a4a28');
  ctx.fillStyle = ped;
  rr(ctx, cx - 62, 330, 124, 150, 8); ctx.fill();
  ctx.fillStyle = '#3a2f1a';
  rr(ctx, cx - 74, 470, 148, 14, 4); ctx.fill();
  // Brass ribs on the pedestal.
  ctx.strokeStyle = 'rgba(60,45,20,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(cx - 58, 360 + i * 40); ctx.lineTo(cx + 58, 360 + i * 40); ctx.stroke();
  }
  // The lens drum: dark glass when out, burning gold when lit.
  const drum = ctx.createLinearGradient(cx - 95, 0, cx + 95, 0);
  if (lit) {
    drum.addColorStop(0, '#7a4d08'); drum.addColorStop(0.35, '#ffd98a');
    drum.addColorStop(0.5, '#fff3c4'); drum.addColorStop(0.65, '#ffd98a'); drum.addColorStop(1, '#7a4d08');
  } else if (primed) {
    drum.addColorStop(0, '#3a2a10'); drum.addColorStop(0.35, '#6a5326');
    drum.addColorStop(0.5, '#8a713a'); drum.addColorStop(0.65, '#6a5326'); drum.addColorStop(1, '#3a2a10');
  } else {
    drum.addColorStop(0, '#0d1a26'); drum.addColorStop(0.35, '#1d3247');
    drum.addColorStop(0.5, '#2a435c'); drum.addColorStop(0.65, '#1d3247'); drum.addColorStop(1, '#0d1a26');
  }
  ctx.fillStyle = drum;
  rr(ctx, cx - 95, top, 190, 212, 18); ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = lit ? 'rgba(120,70,5,0.55)' : 'rgba(140,175,205,0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, cx, top + 106, 78 - i * 14, 96 - i * 16);
    ctx.stroke();
  }
  // Vertical lens slats.
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(cx + i * 26, top + 6); ctx.lineTo(cx + i * 26, top + 206); ctx.stroke();
  }
  // The crack: a jagged line across the lens until the spare is fitted.
  if (!state.lensFitted) {
    ctx.strokeStyle = 'rgba(230,240,250,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 70, top + 40);
    ctx.lineTo(cx - 38, top + 78); ctx.lineTo(cx - 52, top + 110); ctx.lineTo(cx - 12, top + 150);
    ctx.lineTo(cx + 18, top + 128); ctx.lineTo(cx + 44, top + 168); ctx.lineTo(cx + 70, top + 140);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230,240,250,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 12, top + 150); ctx.lineTo(cx - 30, top + 190); ctx.lineTo(cx - 6, top + 205);
    ctx.stroke();
  }
  // Brass frame.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 7;
  rr(ctx, cx - 95, top, 190, 212, 18); ctx.stroke();
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 3;
  rr(ctx, cx - 84, top + 10, 168, 192, 12); ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = '#a8892f';
  ctx.beginPath(); ctx.moveTo(cx - 70, top); ctx.lineTo(cx + 70, top); ctx.lineTo(cx + 52, top - 26); ctx.lineTo(cx - 52, top - 26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, top - 34, 9, 0, Math.PI * 2); ctx.fill();
  // When lit, a beam escapes through the right window.
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.35 * flick;
    const beam = ctx.createLinearGradient(cx + 90, top + 90, 1180, 210);
    beam.addColorStop(0, 'rgba(255,220,140,0.9)'); beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 90, top + 60); ctx.lineTo(1180, 150); ctx.lineTo(1180, 280); ctx.lineTo(cx + 90, top + 130);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// --- room furniture ------------------------------------------------------

function drawDesk(ctx, state) {
  // Desk.
  ctx.fillStyle = '#5a3a22'; rr(ctx, 118, 428, 260, 18, 4); ctx.fill();
  ctx.fillStyle = '#4a2f1c'; ctx.fillRect(132, 446, 14, 60); ctx.fillRect(350, 446, 14, 60);
  // Logbook on the desk, open.
  ctx.save(); ctx.translate(248, 412); ctx.rotate(-0.06);
  ctx.fillStyle = '#7a5a2e'; rr(ctx, -52, -14, 104, 34, 3); ctx.fill();
  ctx.fillStyle = '#f3e6c8'; rr(ctx, -48, -11, 48, 28, 2); ctx.fill(); rr(ctx, 2, -11, 48, 28, 2); ctx.fill();
  // The torn page: a jagged edge on the right leaf once the book is read.
  if (state.readLog) {
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.moveTo(2, -11); ctx.lineTo(20, -11); ctx.lineTo(16, -4); ctx.lineTo(24, 2); ctx.lineTo(14, 8);
    ctx.lineTo(20, 17); ctx.lineTo(2, 17); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-42, -4 + i * 7); ctx.lineTo(-6, -4 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -4 + i * 7); ctx.lineTo(44, -4 + i * 7); ctx.stroke();
  }
  ctx.restore();
  // Inkwell and quill.
  ctx.fillStyle = '#1c2733'; ctx.beginPath(); ctx.arc(330, 424, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(330, 424); ctx.quadraticCurveTo(348, 400, 362, 392); ctx.stroke();
  // Candle on the desk.
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(152, 396, 10, 26);
  if (!state.lit) {
    glow(ctx, 157, 392, 34, 'rgba(255,200,110,A)', 0.5);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(157, 390, 3.5, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCabinet(ctx, state) {
  const x = 1000, y = 300, w = 150, h = 190;
  ctx.fillStyle = '#4a2f1c'; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = '#5a3a22'; rr(ctx, x + 8, y + 8, w - 16, h - 16, 4); ctx.fill();
  // Two doors.
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 10); ctx.lineTo(x + w / 2, y + h - 10); ctx.stroke();
  // Brass lock (or open doors).
  if (state.cabinetOpen) {
    ctx.fillStyle = '#2b1a0c';
    ctx.beginPath(); ctx.moveTo(x + 14, y + 14); ctx.lineTo(x + w / 2 - 4, y + 30); ctx.lineTo(x + w / 2 - 4, y + h - 30); ctx.lineTo(x + 14, y + h - 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w - 14, y + 14); ctx.lineTo(x + w / 2 + 4, y + 30); ctx.lineTo(x + w / 2 + 4, y + h - 30); ctx.lineTo(x + w - 14, y + h - 14); ctx.closePath(); ctx.fill();
    // Inside: the oil can, if not yet taken.
    if (!state.hasOil) {
      ctx.fillStyle = '#7a6a3a';
      rr(ctx, x + 52, y + 96, 46, 54, 6); ctx.fill();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.moveTo(x + 84, y + 96); ctx.lineTo(x + 104, y + 74); ctx.lineTo(x + 110, y + 78); ctx.lineTo(x + 92, y + 100); ctx.closePath(); ctx.fill();
    }
    // The smuggler's scrap, pinned inside the door once the cabinet is open.
    if (state.foundScrap) {
      ctx.fillStyle = '#3a2a3a';
      ctx.beginPath();
      ctx.moveTo(x + 18, y + 40); ctx.lineTo(x + 44, y + 34); ctx.lineTo(x + 50, y + 58); ctx.lineTo(x + 26, y + 66);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 24, y + 48); ctx.lineTo(x + 44, y + 44); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2f1a';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + h / 2, 4, 10);
  }
  // Cabinet sign.
  ctx.fillStyle = '#d8c49a'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SUPPLIES', x + w / 2, y + 26);
}

function drawCoat(ctx, state) {
  // Hook and the keeper's old coat.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(96, 236, 8, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#42563f';
  ctx.beginPath();
  ctx.moveTo(96, 244); ctx.lineTo(78, 268); ctx.lineTo(72, 360); ctx.lineTo(120, 360); ctx.lineTo(114, 268);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,190,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(80, 270); ctx.lineTo(76, 352); ctx.stroke();
  ctx.fillStyle = '#31402e';
  ctx.beginPath(); ctx.moveTo(96, 244); ctx.lineTo(86, 262); ctx.lineTo(106, 262); ctx.closePath(); ctx.fill();
  // The key glints in the pocket until taken.
  if (!state.hasKey) {
    const tw = 0.6 + Math.sin(state.t * 4) * 0.4;
    ctx.fillStyle = `rgba(255, 217, 138, ${0.5 + tw * 0.5})`;
    ctx.beginPath(); ctx.arc(108, 330, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawChart(ctx, state) {
  // Framed chart on the wall; it hangs askew once the note is found.
  ctx.save();
  ctx.translate(462, 159);
  ctx.rotate(state.foundNote ? 0.07 : 0);
  ctx.fillStyle = '#6b4a1f'; rr(ctx, -42, -31, 84, 62, 3); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; rr(ctx, -36, -25, 72, 50, 2); ctx.fill();
  ctx.strokeStyle = '#7a5a2e'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-30, 13); ctx.quadraticCurveTo(-2, -9, 30, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, 19); ctx.quadraticCurveTo(0, 3, 30, 17); ctx.stroke();
  ctx.fillStyle = '#7a5a2e'; ctx.font = '9px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('THE NORTH LIGHT', 0, -13);
  ctx.restore();
}

function drawTelescope(ctx, state) {
  // A brass telescope on a tripod, between the desk and the lamp.
  const x = 480, top = 352;
  ctx.strokeStyle = '#5a4a28'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, top + 20); ctx.lineTo(x - 26, 480); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, top + 20); ctx.lineTo(x + 26, 480); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, top + 20); ctx.lineTo(x, 480); ctx.stroke();
  // The tube, tilted up at the storm.
  ctx.save();
  ctx.translate(x, top); ctx.rotate(-0.35);
  const tube = ctx.createLinearGradient(0, -10, 0, 10);
  tube.addColorStop(0, '#c9a227'); tube.addColorStop(0.5, '#a8892f'); tube.addColorStop(1, '#6b4a1f');
  ctx.fillStyle = tube;
  rr(ctx, -58, -9, 116, 18, 8); ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath(); ctx.arc(58, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.beginPath(); ctx.arc(-58, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRope(ctx) {
  // A coil of rope on the floor by the cabinet.
  const cx = 950, cy = 520;
  ctx.strokeStyle = '#8a7a4a'; ctx.lineWidth = 5;
  for (let r = 26; r >= 8; r -= 6) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#6b5a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx + 20, cy - 16); ctx.quadraticCurveTo(cx + 44, cy - 30, cx + 30, cy - 44); ctx.stroke();
}

function drawStairsDoor(ctx, state, x, label, up) {
  // A tall doorway to the stair: dark inside, warm steps, a brass sign.
  ctx.fillStyle = '#2b1a0c'; rr(ctx, x, 300, 88, 180, 6); ctx.fill();
  ctx.fillStyle = '#3a2412'; rr(ctx, x + 6, 306, 76, 168, 4); ctx.fill();
  // Steps rising (or falling) inside.
  ctx.fillStyle = '#5a3a22';
  for (let i = 0; i < 4; i++) {
    const sy = up ? 452 - i * 32 : 330 + i * 32;
    ctx.fillRect(x + 14, sy, 60, 10);
  }
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  rr(ctx, x, 300, 88, 180, 6); ctx.stroke();
  ctx.fillStyle = '#d8c49a'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + 44, 292);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(up ? '\u2191' : '\u2193', x + 44, 332);
}

function drawCat(ctx, state) {
  // Mackerel the cat, curled on the rug — sitting up once petted.
  const cx = 520, cy = 556;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, cx, cy + 12, 46, 8);
  if (!state.catPetted) {
    // Curled asleep: a dark ring with a tail wrapped round.
    ctx.fillStyle = '#3a3a44';
    ellipse(ctx, cx, cy, 40, 16);
    ctx.fillStyle = '#2b2b33';
    ellipse(ctx, cx - 6, cy - 2, 26, 10);
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(cx + 22, cy - 6, 9, 0, Math.PI * 2); ctx.fill();
    // Ears.
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath(); ctx.moveTo(cx + 14, cy - 12); ctx.lineTo(cx + 17, cy - 20); ctx.lineTo(cx + 21, cy - 12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 24, cy - 13); ctx.lineTo(cx + 28, cy - 20); ctx.lineTo(cx + 31, cy - 11); ctx.closePath(); ctx.fill();
    // Tail.
    ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 36, cy + 4); ctx.quadraticCurveTo(cx - 52, cy - 6, cx - 40, cy - 14); ctx.stroke();
    // Breathing.
    const br = Math.sin(state.t * 1.4) * 1.5;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ellipse(ctx, cx - 6, cy - 2 + br, 22, 8);
  } else {
    // Sitting up, awake, tail curled round its paws.
    ctx.fillStyle = '#3a3a44';
    ellipse(ctx, cx, cy + 2, 30, 12);
    ctx.beginPath(); ctx.arc(cx, cy - 16, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 12, cy - 26); ctx.lineTo(cx - 9, cy - 38); ctx.lineTo(cx - 3, cy - 27); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 27); ctx.lineTo(cx + 9, cy - 38); ctx.lineTo(cx + 12, cy - 26); ctx.closePath(); ctx.fill();
    // Eyes, open and gold.
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(cx - 5, cy - 18, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 5, cy - 18, 2.5, 0, Math.PI * 2); ctx.fill();
    // Tail up.
    ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 26, cy + 4); ctx.quadraticCurveTo(cx + 44, cy - 10, cx + 38, cy - 30); ctx.stroke();
  }
}

function drawCrank(ctx, state) {
  const cx = 742, cy = 398;
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a8892f'; ctx.lineWidth = 5;
  const a = state.lit ? state.t * 1.2 : 0.6;
  for (let i = 0; i < 4; i++) {
    const ang = a + (i * Math.PI) / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 32, cy + Math.sin(ang) * 32); ctx.stroke();
  }
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32, 6, 0, Math.PI * 2); ctx.fill();
  // The bent pin, jammed in the works until it is levered out.
  if (!state.pinOut) {
    ctx.strokeStyle = '#b8a05a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 30); ctx.lineTo(cx + 10, cy - 44); ctx.lineTo(cx + 22, cy - 38); ctx.stroke();
  }
}

// --- Bram, the keeper (he walks) -----------------------------------------

function drawKeeper(ctx, state) {
  const x = state.bramX, ground = 512;
  const walking = state.walkTo !== null && state.walkTo !== undefined;
  // Walk bob and leg swing while he moves.
  const bob = walking ? Math.abs(Math.sin(state.t * 9)) * 4 : 0;
  const swing = walking ? Math.sin(state.t * 9) * 10 : 0;
  const y = ground - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ellipse(ctx, x, ground + 4, 62, 10);
  // Legs (dark, swinging when he walks).
  ctx.strokeStyle = '#1c2b22'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 12, y - 46); ctx.lineTo(x - 12 + swing, ground); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 46); ctx.lineTo(x + 12 - swing, ground); ctx.stroke();
  // Oilskin coat.
  const coat = ctx.createLinearGradient(x - 44, 0, x + 44, 0);
  coat.addColorStop(0, '#1c2b22'); coat.addColorStop(0.5, '#31473a'); coat.addColorStop(1, '#1c2b22');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 118); ctx.lineTo(x - 46, y - 96); ctx.lineTo(x - 52, y - 46);
  ctx.lineTo(x + 52, y - 46); ctx.lineTo(x + 46, y - 96); ctx.lineTo(x + 14, y - 118);
  ctx.closePath(); ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = '#c9a227'; ctx.fillRect(x - 46, y - 56, 92, 6);
  ctx.fillStyle = '#e8c832';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y - 96 + i * 20, 3, 0, Math.PI * 2); ctx.fill(); }
  // Arm, pointing at the lamp when lit, swinging gently while he walks.
  ctx.strokeStyle = '#2b3a2e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  if (state.lit) { ctx.moveTo(x - 40, y - 100); ctx.lineTo(x - 96, y - 150); }
  else if (walking) { ctx.moveTo(x - 40, y - 100); ctx.lineTo(x - 52 - swing, y - 52); }
  else { ctx.moveTo(x - 40, y - 100); ctx.lineTo(x - 58, y - 52); }
  ctx.stroke();
  // Head and beard.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 140, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ececec';
  ctx.beginPath();
  ctx.moveTo(x - 21, y - 130);
  ctx.quadraticCurveTo(x, y - 88, x + 21, y - 130);
  ctx.quadraticCurveTo(x, y - 108, x - 21, y - 130);
  ctx.closePath(); ctx.fill();
  // Sou'wester hat, bright enough to read at a glance.
  ctx.fillStyle = '#f0d43a';
  ctx.beginPath(); ctx.ellipse(x, y - 156, 38, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 158, 22, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b89a1e'; ctx.fillRect(x - 22, y - 160, 44, 4);
  // Eyes, looking at the lamp.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath(); ctx.arc(x - 9, y - 142, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 7, y - 142, 3, 0, Math.PI * 2); ctx.fill();
  // Warm rim light on his lamp side.
  if (state.lit) glow(ctx, x - 30, y - 130, 70, 'rgba(255,200,110,A)', 0.35);
}

// --- the gallery (scene B) -----------------------------------------------

function drawStars(ctx, state) {
  // Fixed star positions (deterministic, so they never flicker between frames).
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173 + 41) % 1280;
    const sy = (i * 97 + 13) % 240;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(state.t * 0.7 + i));
    ctx.fillStyle = `rgba(220,235,250,${0.25 + tw * 0.55})`;
    const r = i % 7 === 0 ? 2.2 : 1.2;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSea(ctx, state) {
  // The sea below the gallery, with the Meridian on the horizon.
  const sea = ctx.createLinearGradient(0, 240, 0, 520);
  sea.addColorStop(0, '#0e2438'); sea.addColorStop(0.6, '#12324a'); sea.addColorStop(1, '#0a1a28');
  ctx.fillStyle = sea; ctx.fillRect(0, 240, W, 280);
  // Moon path on the water.
  ctx.fillStyle = 'rgba(200,220,240,0.10)';
  ctx.beginPath(); ctx.ellipse(320, 380, 130, 60, 0, 0, Math.PI * 2); ctx.fill();
  // Waves.
  ctx.strokeStyle = 'rgba(150,190,215,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = 280 + i * 44;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 10) {
      const yy = wy + Math.sin((x + state.t * 30 + i * 40) * 0.04) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The Meridian, closing in as state.ship grows.
  const sx = 880 + state.ship * 60;
  const sy = 300;
  const s = 1 + state.ship * 0.3;
  ctx.fillStyle = '#05080d';
  ctx.beginPath();
  ctx.moveTo(sx - 52 * s, sy); ctx.lineTo(sx + 52 * s, sy); ctx.lineTo(sx + 40 * s, sy + 18 * s);
  ctx.lineTo(sx - 40 * s, sy + 18 * s); ctx.closePath(); ctx.fill();
  ctx.fillRect(sx - 9 * s, sy - 34 * s, 6 * s, 34 * s);
  ctx.fillRect(sx + 12 * s, sy - 26 * s, 5 * s, 26 * s);
  ctx.fillStyle = 'rgba(255, 217, 138, 0.95)';
  for (let i = -2; i <= 2; i++) ctx.fillRect(sx + i * 18 * s - 3, sy - 8, 7, 7);
}

function drawHousing(ctx, state) {
  // The great lens housing: a big glass dome on a brass base.
  const cx = 420, top = 170;
  const lit = state.lit;
  const flick = lit ? 0.9 + Math.sin(state.t * 7) * 0.05 + Math.sin(state.t * 13) * 0.05 : 0;
  if (lit) {
    glow(ctx, cx, top + 110, 300, 'rgba(255,179,71,A)', 0.55 * flick);
    glow(ctx, cx, top + 110, 150, 'rgba(255,220,140,A)', 0.75 * flick);
  } else if (state.lensFitted && state.oiled) {
    glow(ctx, cx, top + 110, 170, 'rgba(255,200,110,A)', 0.3);
  }
  // Pedestal.
  const ped = ctx.createLinearGradient(cx - 80, 0, cx + 80, 0);
  ped.addColorStop(0, '#5a4a28'); ped.addColorStop(0.5, '#a8892f'); ped.addColorStop(1, '#5a4a28');
  ctx.fillStyle = ped;
  rr(ctx, cx - 72, 380, 144, 132, 8); ctx.fill();
  // The glass dome.
  const dome = ctx.createLinearGradient(cx - 130, 0, cx + 130, 0);
  if (lit) {
    dome.addColorStop(0, '#7a4d08'); dome.addColorStop(0.35, '#ffd98a');
    dome.addColorStop(0.5, '#fff3c4'); dome.addColorStop(0.65, '#ffd98a'); dome.addColorStop(1, '#7a4d08');
  } else {
    dome.addColorStop(0, '#0d1a26'); dome.addColorStop(0.35, '#1d3247');
    dome.addColorStop(0.5, '#2a435c'); dome.addColorStop(0.65, '#1d3247'); dome.addColorStop(1, '#0d1a26');
  }
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.moveTo(cx - 130, 380); ctx.lineTo(cx - 130, top + 60);
  ctx.quadraticCurveTo(cx - 130, top, cx, top); ctx.quadraticCurveTo(cx + 130, top, cx + 130, top + 60);
  ctx.lineTo(cx + 130, 380); ctx.closePath(); ctx.fill();
  // Fresnel rings on the dome.
  ctx.strokeStyle = lit ? 'rgba(120,70,5,0.55)' : 'rgba(140,175,205,0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, cx, top + 150, 104 - i * 20, 118 - i * 22);
    ctx.stroke();
  }
  // The crack until the spare lens is fitted.
  if (!state.lensFitted) {
    ctx.strokeStyle = 'rgba(230,240,250,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 90, top + 60);
    ctx.lineTo(cx - 50, top + 110); ctx.lineTo(cx - 66, top + 150); ctx.lineTo(cx - 16, top + 200);
    ctx.lineTo(cx + 22, top + 168); ctx.lineTo(cx + 58, top + 220); ctx.lineTo(cx + 92, top + 180);
    ctx.stroke();
  }
  // Brass frame and finial.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 130, 380); ctx.lineTo(cx - 130, top + 60);
  ctx.quadraticCurveTo(cx - 130, top, cx, top); ctx.quadraticCurveTo(cx + 130, top, cx + 130, top + 60);
  ctx.lineTo(cx + 130, 380); ctx.stroke();
  ctx.fillStyle = '#a8892f';
  ctx.beginPath(); ctx.arc(cx, top - 8, 10, 0, Math.PI * 2); ctx.fill();
  // When lit, the beam sweeps out over the sea toward the Meridian.
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.4 * flick;
    const beam = ctx.createLinearGradient(cx + 120, top + 120, 1280, 300);
    beam.addColorStop(0, 'rgba(255,220,140,0.9)'); beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 120, top + 80); ctx.lineTo(1280, 220); ctx.lineTo(1280, 360); ctx.lineTo(cx + 120, top + 170);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawWickBox(ctx, state) {
  const x = 700, y = 420, w = 90, h = 70;
  // A shelf under the box.
  ctx.fillStyle = '#5a3a22'; rr(ctx, x - 14, y + h, 118, 10, 3); ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath(); ctx.moveTo(x - 8, y + h + 10); ctx.lineTo(x + w + 8, y + h + 10); ctx.lineTo(x + w + 8, 512); ctx.lineTo(x - 8, 512); ctx.closePath(); ctx.fill();
  // The box.
  ctx.fillStyle = '#6b4a1f'; rr(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = '#7a5a2e'; rr(ctx, x + 5, y + 5, w - 10, h - 10, 3); ctx.fill();
  // Coiled spare wicks inside.
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3;
  for (let r = 18; r >= 6; r -= 5) {
    ctx.beginPath(); ctx.arc(x + 32, y + 34, r, 0, Math.PI * 2); ctx.stroke();
  }
  // The lid, open once the box is opened.
  ctx.save();
  ctx.translate(x + w, y + 4);
  ctx.rotate(state.wickOpen ? -1.1 : 0);
  ctx.fillStyle = '#5a3a22';
  rr(ctx, 0, -8, w, 14, 4); ctx.fill();
  ctx.restore();
  // The key, glinting behind the wicks until taken.
  if (state.wickOpen && !state.hasSeaKey) {
    const tw = 0.6 + Math.sin(state.t * 4) * 0.4;
    ctx.fillStyle = `rgba(255, 217, 138, ${0.5 + tw * 0.5})`;
    ctx.beginPath(); ctx.arc(x + 66, y + 26, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Label.
  ctx.fillStyle = '#d8c49a'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SPARE WICKS', x + w / 2, y + h + 26);
}

function drawChest(ctx, state) {
  const x = 880, y = 380, w = 220, h = 130;
  // Brass-bound sea-chest.
  ctx.fillStyle = '#4a2f1c'; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#5a3a22'; rr(ctx, x + 8, y + 8, w - 16, h - 16, 6); ctx.fill();
  // Brass bands.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 30, y, 10, h);
  ctx.fillRect(x + w - 40, y, 10, h);
  // Lock (or open lid).
  if (state.chestOpen) {
    ctx.fillStyle = '#2b1a0c';
    ctx.beginPath(); ctx.moveTo(x + 10, y + 10); ctx.lineTo(x + w - 10, y + 10); ctx.lineTo(x + w - 10, y + 60); ctx.lineTo(x + 10, y + 60); ctx.closePath(); ctx.fill();
    // The spare lens, wrapped in oilcloth, until taken.
    if (!state.hasLens) {
      ctx.fillStyle = '#e8dcc0';
      rr(ctx, x + 60, y + 66, 100, 44, 6); ctx.fill();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
      ellipse(ctx, x + 110, y + 88, 34, 14); ctx.stroke();
    }
    // The lid, thrown back.
    ctx.save();
    ctx.translate(x + w, y + 6);
    ctx.rotate(-0.9);
    ctx.fillStyle = '#3a2412';
    rr(ctx, 0, -14, w, 20, 6); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2f1a';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + h / 2, 4, 11);
  }
  // Label.
  ctx.fillStyle = '#d8c49a'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SEA-CHEST', x + w / 2, y + h - 12);
}

function drawNest(ctx, state) {
  // The gull's nest on a ledge, high where the gulls can reach.
  const cx = 1080, cy = 180;
  // Ledge.
  ctx.fillStyle = '#5a3a22'; rr(ctx, cx - 70, cy + 18, 140, 12, 4); ctx.fill();
  // Twigs.
  ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 52 + i * 22, cy + 16);
    ctx.quadraticCurveTo(cx - 40 + i * 20, cy - 6, cx - 30 + i * 18, cy + 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5a2e';
  ellipse(ctx, cx, cy + 10, 52, 14);
  // The gull: white body, grey wings, orange beak.
  const flap = state.gullSeen ? Math.sin(state.t * 10) * 0.5 : 0;
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, cx, cy - 8, 26, 16);
  ctx.beginPath(); ctx.arc(cx + 20, cy - 22, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0a832';
  ctx.beginPath(); ctx.moveTo(cx + 28, cy - 24); ctx.lineTo(cx + 40, cy - 20); ctx.lineTo(cx + 28, cy - 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath(); ctx.arc(cx + 22, cy - 24, 2, 0, Math.PI * 2); ctx.fill();
  // Wing, raised when it squawks.
  ctx.fillStyle = '#c9c9c9';
  ctx.save();
  ctx.translate(cx - 4, cy - 14);
  ctx.rotate(-0.5 - flap);
  ellipse(ctx, -12, -8, 22, 8);
  ctx.restore();
}

// --- hover highlight -----------------------------------------------------

function drawHover(ctx, state, hover) {
  if (!hover) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.95)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255, 217, 138, 0.9)';
  ctx.shadowBlur = 18;
  let s = hover.shape;
  if (hover.followsBram) s = { kind: 'circle', x: state.bramX, y: 392, r: 118 };
  if (s.kind === 'circle') {
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 4, 0, Math.PI * 2); ctx.stroke();
  } else if (s.kind === 'rect') {
    rr(ctx, s.x - 4, s.y - 4, s.w + 8, s.h + 8, 10); ctx.stroke();
  }
  ctx.restore();
}

// --- the two scenes ------------------------------------------------------

function drawRoom(ctx, state, hover) {
  // Wall.
  const wall = ctx.createLinearGradient(0, 46, 0, 480);
  wall.addColorStop(0, '#16283d'); wall.addColorStop(0.6, '#1d3a52'); wall.addColorStop(1, '#14273a');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 520);
  // Wall panels.
  ctx.strokeStyle = 'rgba(10,20,32,0.55)'; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 46); ctx.lineTo(x, 480); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(W, 96); ctx.stroke();

  drawChart(ctx, state);
  drawPorthole(ctx, 210, 218, 92, state, false);
  drawPorthole(ctx, 1070, 218, 92, state, true);

  // Floor.
  const floor = ctx.createLinearGradient(0, 480, 0, 720);
  floor.addColorStop(0, '#4a2f1c'); floor.addColorStop(1, '#2b1a0c');
  ctx.fillStyle = floor; ctx.fillRect(0, 480, W, 240);
  ctx.strokeStyle = 'rgba(20,12,4,0.5)'; ctx.lineWidth = 2;
  for (let y = 500; y < 720; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Rug.
  ctx.fillStyle = '#5e1f24';
  ellipse(ctx, 640, 545, 210, 34);
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  ellipse(ctx, 640, 545, 190, 28); ctx.stroke();
  ctx.strokeStyle = '#8a2f36'; ctx.lineWidth = 2;
  ellipse(ctx, 640, 545, 150, 20); ctx.stroke();

  drawCoat(ctx, state);
  drawDesk(ctx, state);
  drawTelescope(ctx, state);
  drawRope(ctx);
  drawCabinet(ctx, state);
  drawStairsDoor(ctx, state, 1192, 'GALLERY', true);
  drawLamp(ctx, state);
  drawCrank(ctx, state);
  drawCat(ctx, state);
  drawKeeper(ctx, state);

  // Dim the room while the lamp is dark; the candle and windows stay.
  if (!state.lit) {
    ctx.fillStyle = 'rgba(4, 8, 16, 0.28)';
    ctx.fillRect(0, 46, W, 474);
    glow(ctx, 157, 392, 60, 'rgba(255,200,110,A)', 0.25);
  }

  drawHover(ctx, state, hover);
}

function drawGallery(ctx, state, hover) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#060d1a'); sky.addColorStop(0.7, '#0d1c30'); sky.addColorStop(1, '#12233a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 260);
  drawStars(ctx, state);
  // Moon.
  ctx.fillStyle = '#e8e2c8';
  ctx.beginPath(); ctx.arc(320, 90, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d2b8';
  ctx.beginPath(); ctx.arc(310, 82, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(330, 100, 5, 0, Math.PI * 2); ctx.fill();

  drawSea(ctx, state);

  // Gallery floor.
  const floor = ctx.createLinearGradient(0, 480, 0, 720);
  floor.addColorStop(0, '#3a2a1a'); floor.addColorStop(1, '#241608');
  ctx.fillStyle = floor; ctx.fillRect(0, 480, W, 240);
  ctx.strokeStyle = 'rgba(16,10,4,0.5)'; ctx.lineWidth = 2;
  for (let y = 500; y < 720; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Railing along the gallery edge.
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(W, 478); ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 40; x < W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 478); ctx.lineTo(x, 440); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 440); ctx.lineTo(W, 440); ctx.stroke();

  drawStairsDoor(ctx, state, 56, 'DOWN', false);
  drawHousing(ctx, state);
  drawWickBox(ctx, state);
  drawChest(ctx, state);
  drawNest(ctx, state);
  drawKeeper(ctx, state);

  // The gallery is open to the night; a faint cold wash over everything.
  if (!state.lit) {
    ctx.fillStyle = 'rgba(4, 8, 16, 0.18)';
    ctx.fillRect(0, 0, W, 720);
  }

  drawHover(ctx, state, hover);
}

export function drawScene(ctx, state, hover) {
  if (state.scene === 'gallery') drawGallery(ctx, state, hover);
  else drawRoom(ctx, state, hover);
}
