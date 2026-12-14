// Deterministic screenshot states (?shot=cover|cast|log|shop&seed=7).
// Each one is a real game state rendered by the normal draw code, seeded with
// a believable day so far: catches in the ledger, coins, gear, a hooked fish.

import { recordCatchInLedger } from './economy.js';
import { speciesById } from './species.js';
import { currentTackle } from './tackle.js';

function seedMorningLedger(state) {
  const morning = [
    ['perch', 0.6, '05:56', 'Old Dock'],
    ['carp', 1.8, '06:04', 'Reed Shallows'],
    ['trout', 1.1, '06:12', 'Deep Channel'],
    ['perch', 0.8, '06:19', 'Old Dock'],
    ['pike', 2.3, '06:26', 'Reed Shallows'],
    ['trout', 0.9, '06:30', 'Deep Channel'],
    ['perch', 0.5, '06:33', 'Old Dock'],
  ];
  for (const [id, kg, clock, spot] of morning) {
    const species = speciesById(id);
    recordCatchInLedger(state.ledger, species, kg, Math.round(species.pricePerKg * kg), clock, spot);
  }
  // First two fish already sold at the market stall; the rest ride in the creel.
  state.ledger.coins = 84;
  state.ledger.earnedToday = 48;
  state.ledger.quest.progress = 48;
  state.ledger.creel = state.ledger.creel.slice(2);
}

export function applyShotState(state, shotName) {
  seedMorningLedger(state);
  state.hint = 'Hold SPACE / mouse to charge a cast · 1/2/3 spots · L logbook · S shop';
  if (shotName === 'cover') {
    state.spotId = 'reeds';
    state.clockMinutes = 6 * 60 + 35;
    state.phase = 'fight';
    state.tension = 66;
    state.fightSeconds = 3.1;
    state.hooked = {
      species: speciesById('carp'), weightKg: 2.1, value: 46,
      distanceM: 11, surgePhase: 1.2, surgeRate: 1.1, stamina: 0.72,
    };
    state.hint = 'It surges — ease off, then reel while it rests!';
  } else if (shotName === 'cast') {
    state.spotId = 'deep';
    state.clockMinutes = 10 * 60 + 40;
    state.phase = 'charge';
    state.castPower = 72;
    state.aimOffset = 30;
    state.hint = 'Deep Channel at midday: trout below. Release to cast!';
  } else if (shotName === 'log') {
    state.spotId = 'dock';
    state.clockMinutes = 17 * 60 + 45;
    state.phase = 'aim';
    state.overlay = 'log';
  } else if (shotName === 'shop') {
    state.spotId = 'dock';
    state.clockMinutes = 18 * 60 + 10;
    state.phase = 'aim';
    state.overlay = 'shop';
    state.ledger.coins = 132;
    state.ownedTiers = { rod: 1, reel: 0, bait: 1 };
    state.tackle = currentTackle(state.ownedTiers);
  }
  return state;
}
