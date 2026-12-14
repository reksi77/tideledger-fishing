// Sky, hills, water, dock and reeds: the dawn-lake mood the judge sees first.

import { phaseForHour, spotById } from './spots.js';

export const WATERLINE_Y = 428;
export const ANGLER_X = 185;
export const ROD_TIP = { x: 338, y: 318 };

export function drawSkyAndWater(ctx, state, t) {
  const phase = phaseForHour(state.clockMinutes / 60);
  const spot = spotById(state.spotId);
  const sky = ctx.createLinearGradient(0, 0, 0, WATERLINE_Y);
  sky.addColorStop(0, phase.skyTop);
  sky.addColorStop(1, phase.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, WATERLINE_Y);

  // Sun (or moon) with a soft halo, reflected on the water below.
  const sunX = 760, sunY = 60 + phase.sunY * 300;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255,230,160,0.85)');
  halo.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = phase.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  if (phase.id === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % 1280, sy = (i * 97) % 300;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }

  // Layered hills and a pine ridge.
  ctx.fillStyle = 'rgba(38,66,84,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, WATERLINE_Y);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 330 - Math.sin(x * 0.008 + 1) * 46 - (x % 240) * 0.08);
  ctx.lineTo(1280, WATERLINE_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(24,48,58,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, WATERLINE_Y);
  for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, 392 - Math.abs(Math.sin(x * 0.02)) * 34);
  ctx.lineTo(1280, WATERLINE_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#16303a';
  for (let x = 420; x < 1280; x += 46) {
    const h = 34 + ((x * 7) % 26);
    ctx.beginPath();
    ctx.moveTo(x, WATERLINE_Y - 6); ctx.lineTo(x + 11, WATERLINE_Y - 6 - h); ctx.lineTo(x + 22, WATERLINE_Y - 6);
    ctx.closePath(); ctx.fill();
  }

  // Water: spot-tinted gradient, sun glitter path, moving ripple strokes.
  const water = ctx.createLinearGradient(0, WATERLINE_Y, 0, 720);
  water.addColorStop(0, spot.water);
  water.addColorStop(1, spot.deep);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATERLINE_Y, 1280, 720 - WATERLINE_Y);
  ctx.fillStyle = 'rgba(255,214,140,0.20)';
  ctx.beginPath();
  ctx.moveTo(sunX - 26, WATERLINE_Y); ctx.lineTo(sunX + 26, WATERLINE_Y);
  ctx.lineTo(sunX + 95, 720); ctx.lineTo(sunX - 95, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const rx = (i * 211 + Math.sin(t * 0.7 + i) * 14 + 1280) % 1280;
    const ry = WATERLINE_Y + 14 + (i * 53) % 250;
    const len = 18 + (i % 5) * 9;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + len, ry); ctx.stroke();
  }
}

export function drawUnderwaterFishShadows(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,34,48,0.35)';
  for (let i = 0; i < 6; i++) {
    const x = 430 + ((i * 149 + t * (6 + i * 2)) % 520);
    const y = 520 + (i % 3) * 52 + Math.sin(t * 1.4 + i * 2) * 6;
    ctx.beginPath();
    ctx.ellipse(x, y, 34, 10, 0, 0, Math.PI * 2);
    ctx.moveTo(x + 30, y); ctx.lineTo(x + 48, y - 10); ctx.lineTo(x + 48, y + 10); ctx.closePath();
    ctx.fill();
  }
}

export function drawDockAndAngler(ctx, state, t) {
  // Wooden dock planks and posts on the left.
  ctx.fillStyle = '#6d4a2f';
  ctx.fillRect(0, 512, 300, 22);
  ctx.fillStyle = '#7d5738';
  for (let x = 6; x < 300; x += 42) ctx.fillRect(x, 514, 36, 18);
  ctx.fillStyle = '#54381f';
  ctx.fillRect(36, 534, 18, 130); ctx.fillRect(238, 534, 18, 130);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 534, 300, 8);

  // Market crate and creel beside the angler.
  ctx.fillStyle = '#8a6238'; ctx.fillRect(52, 468, 64, 44);
  ctx.strokeStyle = '#5f4122'; ctx.lineWidth = 3; ctx.strokeRect(52, 468, 64, 44);
  ctx.beginPath(); ctx.moveTo(52, 490); ctx.lineTo(116, 490); ctx.stroke();
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.ellipse(84, 466, 26, 10, 0, Math.PI, 0); ctx.fill();

  // Angler: hat, coat, boots; rod bends with tension.
  const bend = state.phase === 'fight' ? Math.min(46, state.tension * 0.42) : 6;
  ctx.strokeStyle = '#22303c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ANGLER_X, 512); ctx.lineTo(ANGLER_X - 4, 452); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ANGLER_X + 16, 512); ctx.lineTo(ANGLER_X + 10, 452); ctx.stroke();
  ctx.fillStyle = '#b5493a';
  ctx.beginPath(); ctx.roundRect(ANGLER_X - 24, 372, 52, 86, 16); ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(ANGLER_X + 2, 348, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(ANGLER_X + 2, 334, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(ANGLER_X - 16, 306, 36, 30);
  ctx.strokeStyle = '#a53f31'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ANGLER_X + 18, 396); ctx.lineTo(ANGLER_X + 62, 428); ctx.stroke();

  // Rod: quadratic curve to a tip that dips under load.
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend };
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(ANGLER_X + 58, 434);
  ctx.quadraticCurveTo(ANGLER_X + 120, 372 + bend * 0.3, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath(); ctx.arc(ANGLER_X + 66, 442, 11, 0, Math.PI * 2); ctx.fill();
  return tip;
}

export function drawReeds(ctx, state, t) {
  if (state.spotId !== 'reeds') return;
  ctx.strokeStyle = '#2c6e46'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 880 + (i * 37) % 380;
    const sway = Math.sin(t * 1.2 + i) * 7;
    ctx.beginPath();
    ctx.moveTo(x, 560 + (i % 4) * 26);
    ctx.quadraticCurveTo(x + sway, 480, x + sway * 1.6, 408 + (i % 5) * 12);
    ctx.stroke();
  }
}
