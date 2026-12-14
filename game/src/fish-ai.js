// Fish behaviour: which species takes the bait, fake nibbles versus the true
// bite, and how a hooked fish surges against the line.

import { SPECIES, biteWeightFor, rollCatchWeight, catchValueDollars } from './species.js';
import { pickWeighted, randomBetween } from './random.js';

export function chooseBitingSpecies(random, spotId, phaseId, baitLuck) {
  const entries = SPECIES.map((species) => ({
    value: species,
    weight: biteWeightFor(species, spotId, phaseId, baitLuck),
  }));
  return pickWeighted(random, entries);
}

export function planBiteSequence(random, biteSpeed) {
  // 0-3 teasing nibbles, then the real bite. Pressing on a nibble scares the fish.
  const nibbleCount = Math.floor(random() * 4);
  const nibblesAt = [];
  let at = randomBetween(random, 0.9, 2.0) / biteSpeed;
  for (let i = 0; i < nibbleCount; i++) {
    nibblesAt.push(at);
    at += randomBetween(random, 0.7, 1.6) / biteSpeed;
  }
  return { nibblesAt, trueBiteAt: at + randomBetween(random, 0.6, 1.8) / biteSpeed, biteWindow: 0.95 };
}

export function makeHookedFish(random, species) {
  const weightKg = rollCatchWeight(random, species);
  return {
    species,
    weightKg,
    value: catchValueDollars(species, weightKg),
    distanceM: randomBetween(random, 14, 22),
    surgePhase: random() * Math.PI * 2,
    surgeRate: randomBetween(random, 0.9, 1.5),
    stamina: 1,
  };
}

export function fishSurgeStrength(hooked, elapsedSeconds) {
  // Surges come in waves: ease off while the fish runs, reel while it rests.
  const wave = 0.5 + 0.5 * Math.sin(elapsedSeconds * hooked.surgeRate * 2.2 + hooked.surgePhase);
  const tired = 1 - (1 - hooked.stamina) * 0.45;
  return hooked.species.strength * (0.35 + wave * 0.95) * tired;
}

export function updateFightTension(state, dt, holdingReel) {
  const hooked = state.hooked;
  const surge = fishSurgeStrength(hooked, state.fightSeconds);
  if (holdingReel) {
    state.tension += (26 + surge * 62) * dt;
    hooked.distanceM -= (3.4 * state.tackle.reelSpeed) * (1 - surge * 0.55) * dt;
    hooked.stamina = Math.max(0.25, hooked.stamina - dt * 0.045);
    state.slackSeconds = 0;
  } else {
    state.tension -= 55 * dt;
    hooked.distanceM += surge * 1.5 * dt;
    if (state.tension < 6) state.slackSeconds += dt; else state.slackSeconds = 0;
  }
  state.tension = Math.max(0, Math.min(state.tackle.tensionCap + 25, state.tension));
  hooked.distanceM = Math.max(0, Math.min(30, hooked.distanceM));
  if (state.tension > state.tackle.tensionCap) state.overTensionSeconds += dt;
  else state.overTensionSeconds = Math.max(0, state.overTensionSeconds - dt * 2);
}
