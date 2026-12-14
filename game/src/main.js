// Tideledger — Dawn Market Fishing. Cast from the dock, read fake nibbles
// against the true bite, fight the fish on line tension, then sell the creel
// at the market and upgrade your tackle before the day ends.

import { makeSeededRandom, randomBetween } from './random.js';
import { spotById, phaseForHour, formatClock } from './spots.js';
import { currentTackle, nextTierFor } from './tackle.js';
import { makeLedger, recordCatchInLedger, sellWholeCreel, startNewDayInLedger } from './economy.js';
import { chooseBitingSpecies, planBiteSequence, makeHookedFish, updateFightTension } from './fish-ai.js';
import { drawSkyAndWater, drawUnderwaterFishShadows, drawDockAndAngler, drawReeds, WATERLINE_Y } from './render-water.js';
import { drawFishShape, drawBobber, drawSplashRings, drawSplashDroplets } from './render-fish.js';
import {
  clickableAreas, drawTopBarAndCounter, drawSpotChips, drawDayLedgerPanel,
  drawActionButtons, drawTensionMeter, drawCastPower, drawHintBar,
  drawCenterBanner, drawBiteCue, drawShopOverlay, drawLogbookOverlay,
} from './render-hud.js';
import { attachInput } from './input.js';
import { applyShotState } from './shots.js';
import * as sound from './audio.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const random = makeSeededRandom(Number(params.get('seed')) || 20261214);

const state = {
  phase: 'aim', overlay: null, spotId: 'dock',
  clockMinutes: 5 * 60 + 50,
  ledger: makeLedger(),
  ownedTiers: { rod: 0, reel: 0, bait: 0 },
  tackle: null,
  castPower: 0, powerDirection: 1, aimOffset: 0,
  bobber: { x: 640, y: WATERLINE_Y + 26 },
  castFrom: null, castTargetX: 640, castSeconds: 0,
  waitSeconds: 0, bitePlan: null, biteState: 'waiting', bitingSpecies: null,
  hooked: null, tension: 0, fightSeconds: 0,
  slackSeconds: 0, overTensionSeconds: 0, holdingReel: false,
  banner: null, bannerSeconds: 0, phaseSeconds: 0,
  hint: 'Hold SPACE / mouse to charge a cast · 1/2/3 spots · L logbook · S shop',
};
state.tackle = currentTackle(state.ownedTiers);
if (shotName) applyShotState(state, shotName);

function showBanner(title, sub, seconds = 2.6) {
  state.banner = { title, sub };
  state.bannerSeconds = seconds;
  statusLine.textContent = `${title}. ${sub}`;
}

function advanceClock(minutes) {
  state.clockMinutes += minutes;
  if (state.clockMinutes >= 23 * 60) {
    state.clockMinutes = 5 * 60 + 50;
    startNewDayInLedger(state.ledger);
    showBanner('🌅 A new dawn', 'Yesterday\'s ledger is closed. Fresh quest on the board!', 3.4);
  }
}

function beginCastCharge() {
  state.phase = 'charge';
  state.castPower = 0;
  state.powerDirection = 1;
  state.hint = 'Release to throw — further casts reach deeper fish';
}

function releaseCast() {
  const spot = spotById(state.spotId);
  const reach = (state.castPower / 100) * 430 * state.tackle.castPower + spot.castBonus * 4;
  state.castTargetX = Math.min(930, 440 + reach + state.aimOffset);
  state.castFrom = { x: 338, y: 318 };
  state.castSeconds = 0;
  state.phase = 'cast-fly';
  sound.playCastWhoosh();
}

function bobberLands() {
  state.bobber = { x: state.castTargetX, y: WATERLINE_Y + 24 + randomBetween(random, 0, 26) };
  state.phase = 'wait';
  state.waitSeconds = 0;
  state.biteState = 'waiting';
  state.bitePlan = planBiteSequence(random, state.tackle.biteSpeed);
  state.bitingSpecies = chooseBitingSpecies(random, state.spotId,
    phaseForHour(state.clockMinutes / 60).id, state.tackle.baitLuck);
  state.hint = 'Watch the bobber… small dips are nibbles. Press only on the big bite!';
  sound.playBobberPlip();
  advanceClock(9);
}

function pressToHook() {
  if (state.biteState === 'true') {
    state.hooked = makeHookedFish(random, state.bitingSpecies);
    state.hooked.distanceM = Math.max(8, (state.bobber.x - 400) / 24);
    state.phase = 'fight';
    state.tension = 34;
    state.fightSeconds = 0;
    state.slackSeconds = 0;
    state.overTensionSeconds = 0;
    state.holdingReel = true;
    state.hint = 'Hooked! Hold to reel, release when it surges — watch the tension!';
    sound.playHookSet();
  } else if (state.biteState === 'nibble') {
    state.phase = 'aim';
    showBanner('Too eager!', 'That was only a nibble — the fish bolted. Cast again.');
    sound.playLineSnap();
  } else {
    state.phase = 'aim';
    state.hint = 'Reeled in empty. Hold to charge the next cast.';
  }
}

function landTheFish() {
  const hooked = state.hooked;
  const entry = recordCatchInLedger(state.ledger, hooked.species, hooked.weightKg, hooked.value,
    formatClock(state.clockMinutes), spotById(state.spotId).name);
  state.phase = 'landed';
  state.phaseSeconds = 0;
  state.holdingReel = false;
  showBanner(`🎣 ${entry.name} — ${entry.kg.toFixed(2)} kg!`,
    `Worth $${entry.value} at market · ${state.ledger.caughtToday} caught today`);
  sound.playLandingSplash();
  advanceClock(22);
}

function loseTheFish(reason) {
  state.phase = 'aim';
  state.hooked = null;
  state.holdingReel = false;
  showBanner(reason === 'snap' ? '💥 The line snapped!' : 'It shook free…',
    reason === 'snap' ? 'Ease off sooner when the meter hits red.' : 'Keep some tension on — slack line lets it escape.');
  sound.playLineSnap();
  advanceClock(14);
}

function handleShopOrLogClick(areaId) {
  if (areaId === 'close-overlay') state.overlay = null;
  else if (areaId === 'open-log') state.overlay = 'log';
  else if (areaId === 'open-shop') state.overlay = 'shop';
  else if (areaId.startsWith('spot:')) {
    if (state.phase === 'aim' || state.phase === 'charge') {
      state.spotId = areaId.slice(5);
      state.hint = `${spotById(state.spotId).name}: ${spotById(state.spotId).blurb}`;
    }
  } else if (areaId === 'sell-creel') {
    const { value, questReward } = sellWholeCreel(state.ledger);
    if (value > 0) {
      sound.playCoinArpeggio();
      showBanner(`💰 Sold for $${value}`, questReward ? `Quest complete! Bonus $${questReward}` : 'Coins in hand — upgrade your tackle!');
    }
  } else if (areaId.startsWith('buy:')) {
    const lineId = areaId.slice(4);
    const next = nextTierFor(lineId, state.ownedTiers);
    if (next && state.ledger.coins >= next.tier.price) {
      state.ledger.coins -= next.tier.price;
      state.ownedTiers[lineId] = next.index;
      state.tackle = currentTackle(state.ownedTiers);
      sound.playCoinArpeggio();
      showBanner(`✨ ${next.tier.name}`, next.tier.note);
    } else if (next) {
      showBanner('Not enough coins', `The ${next.tier.name} costs $${next.tier.price} — sell more fish!`);
    }
  }
}

function onPress(point) {
  sound.ensureAudioStarted();
  if (point) {
    const area = clickableAreas(state).find((entry) =>
      point.x >= entry.x && point.x <= entry.x + entry.w && point.y >= entry.y && point.y <= entry.y + entry.h);
    if (area) { handleShopOrLogClick(area.id); return; }
  }
  if (state.overlay) return;
  if (state.phase === 'aim') beginCastCharge();
  else if (state.phase === 'wait') pressToHook();
  else if (state.phase === 'fight') state.holdingReel = true;
}

function onRelease() {
  if (state.phase === 'charge') releaseCast();
  if (state.phase === 'fight') state.holdingReel = false;
}

function onCommand(key) {
  sound.ensureAudioStarted();
  if (key === '1' || key === '2' || key === '3') handleShopOrLogClick(`spot:${['dock', 'reeds', 'deep'][Number(key) - 1]}`);
  else if (key === 'l') state.overlay = state.overlay === 'log' ? null : 'log';
  else if (key === 's') state.overlay = state.overlay === 'shop' ? null : 'shop';
  else if (key === 'escape') state.overlay = null;
  else if (key === 'arrowleft') state.aimOffset = Math.max(-70, state.aimOffset - 14);
  else if (key === 'arrowright') state.aimOffset = Math.min(70, state.aimOffset + 14);
}

attachInput(canvas, {
  onPress, onRelease, onCommand,
  onAim: (point) => { state.aimOffset = Math.max(-70, Math.min(70, (point.x - 680) / 4)); },
});

function updateGame(dt) {
  if (state.bannerSeconds > 0) {
    state.bannerSeconds -= dt;
    if (state.bannerSeconds <= 0) state.banner = null;
  }
  state.phaseSeconds += dt;
  if (state.overlay) return;

  if (state.phase === 'charge') {
    state.castPower += state.powerDirection * dt * 95;
    if (state.castPower >= 100) { state.castPower = 100; state.powerDirection = -1; }
    if (state.castPower <= 0) { state.castPower = 0; state.powerDirection = 1; }
  } else if (state.phase === 'cast-fly') {
    state.castSeconds += dt;
    if (state.castSeconds >= 0.85) bobberLands();
  } else if (state.phase === 'wait') {
    state.waitSeconds += dt;
    const plan = state.bitePlan;
    const nibbling = plan.nibblesAt.some((at) => state.waitSeconds >= at && state.waitSeconds <= at + 0.45);
    const previous = state.biteState;
    if (state.waitSeconds >= plan.trueBiteAt && state.waitSeconds <= plan.trueBiteAt + plan.biteWindow) state.biteState = 'true';
    else if (state.waitSeconds > plan.trueBiteAt + plan.biteWindow) {
      state.phase = 'aim';
      showBanner('It slipped away…', 'The true bite is the big dip with the red mark. Cast again.');
      return;
    } else state.biteState = nibbling ? 'nibble' : 'waiting';
    if (state.biteState === 'nibble' && previous !== 'nibble') sound.playNibbleTick();
    if (state.biteState === 'true' && previous !== 'true') sound.playTrueBiteDing();
  } else if (state.phase === 'fight') {
    state.fightSeconds += dt;
    updateFightTension(state, dt, state.holdingReel);
    if (state.holdingReel && Math.floor(state.fightSeconds * 9) !== Math.floor((state.fightSeconds - dt) * 9)) sound.playReelClick();
    if (state.overTensionSeconds > 0.7) loseTheFish('snap');
    else if (state.slackSeconds > 2.4) loseTheFish('escape');
    else if (state.hooked.distanceM <= 0.4) landTheFish();
  } else if (state.phase === 'landed') {
    if (state.phaseSeconds > 2.8) { state.phase = 'aim'; state.hooked = null; state.hint = 'Hold to charge the next cast · S to sell at the market'; }
  }
}

function drawLineTo(ctx2, tip, targetX, targetY, tautness) {
  const sag = (1 - tautness) * 70;
  ctx2.strokeStyle = 'rgba(245,250,255,0.92)';
  ctx2.lineWidth = 2.6;
  ctx2.beginPath();
  ctx2.moveTo(tip.x, tip.y);
  ctx2.quadraticCurveTo((tip.x + targetX) / 2, Math.min(tip.y, targetY) + sag, targetX, targetY);
  ctx2.stroke();
}

function fightFishPosition(t) {
  const hooked = state.hooked;
  const x = Math.min(920, 430 + hooked.distanceM * 26);
  const leap = Math.max(0, Math.sin(t * 2.4)) * 74;
  return { x, y: WATERLINE_Y + 34 - leap, size: 44 + hooked.weightKg * 17, leap };
}

function drawGame(t) {
  drawSkyAndWater(ctx, state, t);
  drawUnderwaterFishShadows(ctx, state, t);
  drawReeds(ctx, state, t);
  const tip = drawDockAndAngler(ctx, state, t);

  if (state.phase === 'aim' || state.phase === 'charge') {
    const power = state.phase === 'charge' ? state.castPower : 55;
    const targetX = Math.min(930, 440 + (power / 100) * 430 * state.tackle.castPower + state.aimOffset);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 1; i <= 9; i++) {
      const p = i / 10;
      const x = tip.x + (targetX - tip.x) * p;
      const y = tip.y + (WATERLINE_Y + 26 - tip.y) * p - Math.sin(p * Math.PI) * 150;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
    drawSplashRings(ctx, targetX, WATERLINE_Y + 26, t, 0.5);
  } else if (state.phase === 'cast-fly') {
    const p = Math.min(1, state.castSeconds / 0.85);
    const x = state.castFrom.x + (state.castTargetX - state.castFrom.x) * p;
    const y = state.castFrom.y + (WATERLINE_Y + 26 - state.castFrom.y) * p - Math.sin(p * Math.PI) * 170;
    drawLineTo(ctx, tip, x, y, 0.35);
    drawBobber(ctx, x, y, 0);
  } else if (state.phase === 'wait') {
    const dip = state.biteState === 'true' ? 15 : state.biteState === 'nibble' ? 6 + Math.sin(t * 18) * 3 : Math.sin(t * 2.2) * 3;
    drawLineTo(ctx, tip, state.bobber.x, state.bobber.y + dip - 18, 0.25);
    drawSplashRings(ctx, state.bobber.x, state.bobber.y + 8, t, state.biteState === 'true' ? 1 : 0.55);
    drawBobber(ctx, state.bobber.x, state.bobber.y, dip);
    if (state.biteState === 'true') drawBiteCue(ctx, state.bobber.x, state.bobber.y, t);
    else if (state.biteState === 'nibble') {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('…nibble…', state.bobber.x, state.bobber.y - 52);
    }
  } else if ((state.phase === 'fight' || state.phase === 'landed') && state.hooked) {
    const fish = state.phase === 'landed'
      ? { x: 392, y: 430, size: 52 + state.hooked.weightKg * 17, leap: 60 }
      : fightFishPosition(t);
    drawSplashRings(ctx, fish.x, WATERLINE_Y + 30, t, 1);
    drawSplashDroplets(ctx, fish.x, WATERLINE_Y + 26, t, 22);
    drawFishShape(ctx, state.hooked.species, fish.x, fish.y, fish.size, -0.42, false);
    drawLineTo(ctx, tip, fish.x - fish.size * 0.89, fish.y + fish.size * 0.45, Math.min(1, state.tension / 80));
  }

  drawTopBarAndCounter(ctx, state);
  drawSpotChips(ctx, state);
  drawDayLedgerPanel(ctx, state);
  drawActionButtons(ctx, state);
  drawTensionMeter(ctx, state);
  drawCastPower(ctx, state);
  drawHintBar(ctx, state);
  if (!state.overlay) drawCenterBanner(ctx, state);
  if (state.overlay === 'shop') drawShopOverlay(ctx, state);
  if (state.overlay === 'log') drawLogbookOverlay(ctx, state);
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (shotName) {
    drawGame(2.35); // frozen, deterministic pose for screenshots
  } else {
    updateGame(dt);
    drawGame(now / 1000);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
