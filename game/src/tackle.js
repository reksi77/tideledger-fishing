// Tackle shop stock: rods, reels and bait. Each tier changes how casting and
// fighting actually feel, not just a number on a card.

export const TACKLE_LINES = [
  { id: 'rod', name: 'Rod', tiers: [
    { name: 'Bamboo Rod', price: 0, castPower: 1.0, tensionCap: 100, note: 'Casts to the reeds' },
    { name: 'Cedar Rod', price: 60, castPower: 1.18, tensionCap: 118, note: '+18% cast, stronger line' },
    { name: 'Carbon Rod', price: 160, castPower: 1.38, tensionCap: 140, note: '+38% cast, forgiving tip' },
  ] },
  { id: 'reel', name: 'Reel', tiers: [
    { name: 'Hand Reel', price: 0, reelSpeed: 1.0, note: 'Slow and honest' },
    { name: 'Brass Reel', price: 55, reelSpeed: 1.3, note: 'Reels 30% faster' },
    { name: 'Tournament Reel', price: 150, reelSpeed: 1.65, note: 'Reels 65% faster' },
  ] },
  { id: 'bait', name: 'Bait', tiers: [
    { name: 'Bread Crust', price: 0, baitLuck: 1.0, biteSpeed: 1.0, note: 'Perch love it' },
    { name: 'Worm Tin', price: 40, baitLuck: 1.6, biteSpeed: 1.25, note: 'Faster, rarer bites' },
    { name: 'Golden Lure', price: 130, baitLuck: 2.6, biteSpeed: 1.5, note: 'Koi cannot resist' },
  ] },
];

export function currentTackle(ownedTiers) {
  const rod = TACKLE_LINES[0].tiers[ownedTiers.rod];
  const reel = TACKLE_LINES[1].tiers[ownedTiers.reel];
  const bait = TACKLE_LINES[2].tiers[ownedTiers.bait];
  return {
    rodName: rod.name, reelName: reel.name, baitName: bait.name,
    castPower: rod.castPower, tensionCap: rod.tensionCap,
    reelSpeed: reel.reelSpeed, baitLuck: bait.baitLuck, biteSpeed: bait.biteSpeed,
  };
}

export function nextTierFor(lineId, ownedTiers) {
  const line = TACKLE_LINES.find((entry) => entry.id === lineId);
  const nextIndex = ownedTiers[lineId] + 1;
  return nextIndex < line.tiers.length ? { line, tier: line.tiers[nextIndex], index: nextIndex } : null;
}
