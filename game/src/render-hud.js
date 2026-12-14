// HUD: catch counter, clock and spot chips, the always-visible day ledger,
// tension meter, and the logbook / tackle-shop overlays. Big type throughout,
// so the cover still reads when the judge shrinks it.

import { SPOTS, phaseForHour, formatClock } from './spots.js';
import { creelValueDollars } from './economy.js';
import { TACKLE_LINES } from './tackle.js';
import { drawFishShape } from './render-fish.js';
import { speciesById } from './species.js';

export const LOG_PANEL = { x: 968, y: 88, w: 296, h: 452 };

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
}

function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function clickableAreas(state) {
  const areas = [];
  SPOTS.forEach((spot, i) => areas.push({ id: `spot:${spot.id}`, x: 404 + i * 168, y: 88, w: 158, h: 44 }));
  areas.push({ id: 'open-log', x: 968, y: 556, w: 142, h: 52 });
  areas.push({ id: 'open-shop', x: 1122, y: 556, w: 142, h: 52 });
  if (state.overlay === 'shop') {
    areas.push({ id: 'sell-creel', x: 392, y: 560, w: 496, h: 56 });
    TACKLE_LINES.forEach((line, i) => areas.push({ id: `buy:${line.id}`, x: 392, y: 268 + i * 92, w: 496, h: 80 }));
    areas.push({ id: 'close-overlay', x: 830, y: 108, w: 58, h: 52 });
  }
  if (state.overlay === 'log') areas.push({ id: 'close-overlay', x: 830, y: 108, w: 58, h: 52 });
  return areas;
}

export function drawTopBarAndCounter(ctx, state) {
  panel(ctx, 14, 12, 1252, 66, 'rgba(13,32,46,0.82)');
  text(ctx, 'TIDELEDGER', 34, 36, 30, '#ffd98a');
  text(ctx, 'Dawn Market Fishing', 34, 62, 17, '#cfe6f2', 'left', 600);
  const ledger = state.ledger;
  text(ctx, `🎣 ${ledger.caughtToday} caught`, 330, 36, 29, '#ffffff');
  text(ctx, `${ledger.kilosToday.toFixed(1)} kg today`, 330, 62, 18, '#cfe6f2', 'left', 600);
  const phase = phaseForHour(state.clockMinutes / 60);
  text(ctx, `${formatClock(state.clockMinutes)} · ${phase.name}`, 640, 36, 28, '#ffffff', 'center');
  text(ctx, `Quest: ${ledger.quest.text}  ${ledger.quest.progress}/${ledger.quest.target}${ledger.quest.done ? ' ✓' : ''}`,
    640, 62, 17, '#ffe1a8', 'center', 600);
  text(ctx, `$${ledger.coins}`, 1246, 36, 30, '#8fe388', 'right');
  text(ctx, `creel $${creelValueDollars(ledger)}`, 1246, 62, 18, '#cfe6f2', 'right', 600);
}

export function drawSpotChips(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 404 + i * 168, active = state.spotId === spot.id;
    panel(ctx, x, 88, 158, 44, active ? 'rgba(217,164,65,0.95)' : 'rgba(13,32,46,0.72)');
    text(ctx, `${spot.key} ${spot.name}`, x + 79, 110, 18, active ? '#22303c' : '#eaf4fa', 'center');
  });
  const spot = SPOTS.find((entry) => entry.id === state.spotId);
  panel(ctx, 446, 138, 420, 30, 'rgba(13,32,46,0.55)');
  text(ctx, `${spot.blurb} · depth ${spot.depthM} m`, 656, 154, 18, '#ffffff', 'center', 600);
}

export function drawDayLedgerPanel(ctx, state) {
  const { x, y, w, h } = LOG_PANEL;
  panel(ctx, x, y, w, h, 'rgba(250,243,224,0.96)');
  const ledger = state.ledger;
  text(ctx, 'DAY LEDGER', x + 20, y + 30, 24, '#5f4122');
  text(ctx, `Today's catch  $${ledger.earnedToday + creelValueDollars(ledger)}`, x + 20, y + 64, 21, '#22303c');
  text(ctx, ledger.bestToday ? `Best: ${ledger.bestToday.name} ${ledger.bestToday.kg.toFixed(1)} kg` : 'Best: —',
    x + 20, y + 92, 18, '#6b5636', 'left', 600);
  ctx.strokeStyle = '#c9b183'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 18, y + 112); ctx.lineTo(x + w - 18, y + 112); ctx.stroke();
  if (ledger.logbook.length === 0) {
    text(ctx, 'No fish yet — cast out!', x + 20, y + 142, 19, '#6b5636', 'left', 600);
  }
  ledger.logbook.slice(0, 7).forEach((entry, i) => {
    const rowY = y + 140 + i * 42;
    drawFishShape(ctx, speciesById(entry.speciesId), x + 42, rowY, 26, 0, false);
    text(ctx, entry.name, x + 82, rowY - 9, 18, '#22303c');
    text(ctx, `${entry.kg.toFixed(1)} kg · ${entry.clockText}`, x + 82, rowY + 13, 15, '#6b5636', 'left', 600);
    text(ctx, `$${entry.value}`, x + w - 20, rowY, 20, '#2c7a3f', 'right');
  });
  text(ctx, `Gear: ${state.tackle.rodName} · ${state.tackle.baitName}`, x + 20, y + h - 24, 16, '#6b5636', 'left', 600);
}

export function drawActionButtons(ctx, state) {
  for (const [id, label] of [['open-log', '📖 Logbook (L)'], ['open-shop', '🛒 Shop (S)']]) {
    const area = clickableAreas(state).find((entry) => entry.id === id);
    panel(ctx, area.x, area.y, area.w, area.h, 'rgba(13,32,46,0.85)');
    text(ctx, label, area.x + area.w / 2, area.y + 27, 19, '#ffffff', 'center');
  }
}

export function drawTensionMeter(ctx, state) {
  if (state.phase !== 'fight' && state.phase !== 'landed') return;
  const x = 330, y = 622, w = 560, h = 34;
  panel(ctx, x - 14, y - 44, w + 28, 96, 'rgba(13,32,46,0.85)');
  text(ctx, state.hooked ? `TENSION · ${state.hooked.species.name} ${state.hooked.distanceM.toFixed(0)} m` : 'LINE TENSION',
    x, y - 22, 20, '#ffffff');
  ctx.fillStyle = '#31485c'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  const cap = state.tackle.tensionCap;
  const zones = [[0, 0.45, '#57c46a'], [0.45, 0.78, '#f2c14e'], [0.78, 1.0, '#e23b2e']];
  for (const [from, to, color] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x + from * w, y, (to - from) * w, h);
    ctx.globalAlpha = 1;
  }
  const fill = Math.min(1, state.tension / cap);
  ctx.fillStyle = fill > 0.85 ? '#ff5040' : fill > 0.6 ? '#ffd23e' : '#7ee787';
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(14, fill * w), h, 10); ctx.fill();
  text(ctx, state.tension > cap * 0.85 ? 'EASE OFF!' : state.tension < 8 ? 'TOO SLACK!' : 'HOLD / RELEASE TO REEL',
    x + w, y - 22, 20, state.tension > cap * 0.85 ? '#ff8a7a' : '#ffe1a8', 'right');
}

export function drawCastPower(ctx, state) {
  if (state.phase !== 'charge') return;
  const x = 430, y = 560, w = 420;
  panel(ctx, x - 14, y - 42, w + 28, 88, 'rgba(13,32,46,0.85)');
  text(ctx, 'CAST POWER — release to throw', x, y - 20, 20, '#ffffff');
  ctx.fillStyle = '#31485c'; ctx.beginPath(); ctx.roundRect(x, y, w, 26, 9); ctx.fill();
  ctx.fillStyle = state.castPower > 88 ? '#ff5040' : '#ffd23e';
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(12, state.castPower / 100 * w), 26, 9); ctx.fill();
}

export function drawHintBar(ctx, state) {
  panel(ctx, 14, 664, 940, 44, 'rgba(13,32,46,0.78)');
  text(ctx, state.hint, 34, 687, 20, '#eaf4fa', 'left', 600);
}

export function drawCenterBanner(ctx, state) {
  if (!state.banner) return;
  panel(ctx, 300, 196, 560, 104, 'rgba(13,32,46,0.88)');
  text(ctx, state.banner.title, 580, 232, 34, '#ffd98a', 'center');
  text(ctx, state.banner.sub, 580, 272, 21, '#ffffff', 'center', 600);
}

export function drawBiteCue(ctx, x, y, t) {
  const bounce = Math.sin(t * 14) * 5;
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath(); ctx.arc(x, y - 74 + bounce, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, '!', x, y - 72 + bounce, 38, '#ffffff', 'center');
  text(ctx, 'PRESS!', x, y - 118 + bounce, 24, '#ffffff', 'center');
}

export function drawShopOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8,20,30,0.62)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 360, 92, 560, 548, 'rgba(250,243,224,0.98)');
  text(ctx, '🛒 TACKLE & MARKET', 392, 132, 30, '#5f4122');
  text(ctx, `$${state.ledger.coins}`, 800, 132, 30, '#2c7a3f', 'right');
  text(ctx, '✕', 859, 134, 28, '#5f4122', 'center');
  text(ctx, `Creel: ${state.ledger.creel.length} fish worth $${creelValueDollars(state.ledger)}`, 392, 176, 21, '#22303c');
  text(ctx, `Quest ${state.ledger.quest.progress}/${state.ledger.quest.target} — reward $${state.ledger.quest.reward}`, 392, 206, 18, '#6b5636', 'left', 600);
  TACKLE_LINES.forEach((line, i) => {
    const y = 268 + i * 92;
    const owned = state.ownedTiers[line.id];
    const current = line.tiers[owned];
    const next = line.tiers[owned + 1];
    panel(ctx, 392, y, 496, 80, 'rgba(255,255,255,0.75)');
    text(ctx, `${line.name}: ${current.name}`, 412, y + 24, 21, '#22303c');
    text(ctx, next ? `Next: ${next.name} — ${next.note}` : 'Best in the shop ✓', 412, y + 54, 17, '#6b5636', 'left', 600);
    if (next) text(ctx, `$${next.price}`, 868, y + 40, 26, state.ledger.coins >= next.price ? '#2c7a3f' : '#b5493a', 'right');
  });
  panel(ctx, 392, 560, 496, 56, 'rgba(44,122,63,0.95)');
  text(ctx, `SELL WHOLE CREEL  +$${creelValueDollars(state.ledger)}`, 640, 589, 24, '#ffffff', 'center');
}

export function drawLogbookOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8,20,30,0.62)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 360, 92, 560, 548, 'rgba(250,243,224,0.98)');
  text(ctx, '📖 LOGBOOK', 392, 132, 30, '#5f4122');
  text(ctx, '✕', 859, 134, 28, '#5f4122', 'center');
  text(ctx, `${state.ledger.caughtToday} caught · ${state.ledger.kilosToday.toFixed(1)} kg · earned $${state.ledger.earnedToday}`,
    392, 176, 20, '#22303c');
  if (state.ledger.logbook.length === 0) text(ctx, 'Nothing logged yet today.', 392, 226, 20, '#6b5636', 'left', 600);
  state.ledger.logbook.slice(0, 9).forEach((entry, i) => {
    const y = 222 + i * 44;
    drawFishShape(ctx, speciesById(entry.speciesId), 436, y, 30, 0, false);
    text(ctx, entry.name, 486, y - 9, 20, '#22303c');
    text(ctx, `${entry.kg.toFixed(2)} kg · ${entry.spotName} · ${entry.clockText}`, 486, y + 14, 16, '#6b5636', 'left', 600);
    text(ctx, `$${entry.value}`, 868, y, 22, '#2c7a3f', 'right');
  });
}
