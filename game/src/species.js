// The lake's fish: size, price, fight strength, colours, and when each one bites.
// weights are per spot id and per time-of-day phase; a missing key means "rarely here".

export const SPECIES = [
  { id: 'perch', name: 'Sun Perch', minKg: 0.2, maxKg: 0.9, pricePerKg: 14, strength: 0.35,
    body: '#e8a13a', belly: '#f7d774', fin: '#c46a1e', stripe: '#8a4d12', pattern: 'bars',
    spots: { dock: 30, reeds: 26, deep: 8 }, phases: { dawn: 20, day: 30, dusk: 18, night: 4 } },
  { id: 'carp', name: 'Golden Carp', minKg: 0.8, maxKg: 3.4, pricePerKg: 22, strength: 0.62,
    body: '#d9902f', belly: '#f4c95d', fin: '#a8641a', stripe: '#7c4a10', pattern: 'scales',
    spots: { dock: 14, reeds: 22, deep: 16 }, phases: { dawn: 26, day: 14, dusk: 24, night: 8 } },
  { id: 'trout', name: 'Silver Trout', minKg: 0.5, maxKg: 2.2, pricePerKg: 30, strength: 0.72,
    body: '#9fc6d8', belly: '#e8f4f8', fin: '#5d8aa3', stripe: '#3f6b84', pattern: 'speckles',
    spots: { dock: 8, reeds: 10, deep: 26 }, phases: { dawn: 24, day: 16, dusk: 20, night: 6 } },
  { id: 'catfish', name: 'Mud Catfish', minKg: 1.2, maxKg: 5.5, pricePerKg: 18, strength: 0.85,
    body: '#5d6e5a', belly: '#a9b39b', fin: '#42503f', stripe: '#33402f', pattern: 'whiskers',
    spots: { dock: 10, reeds: 14, deep: 22 }, phases: { dawn: 10, day: 6, dusk: 22, night: 30 } },
  { id: 'pike', name: 'Reed Pike', minKg: 0.9, maxKg: 4.0, pricePerKg: 34, strength: 0.95,
    body: '#4e7d4a', belly: '#cfe0b8', fin: '#33542f', stripe: '#27401f', pattern: 'longjaw',
    spots: { dock: 4, reeds: 24, deep: 10 }, phases: { dawn: 18, day: 12, dusk: 26, night: 8 } },
  { id: 'koi', name: 'Ledger Koi', minKg: 1.5, maxKg: 4.5, pricePerKg: 70, strength: 0.8,
    body: '#f2ede2', belly: '#ffffff', fin: '#d95f43', stripe: '#c73e2c', pattern: 'patches',
    spots: { dock: 3, reeds: 5, deep: 5 }, phases: { dawn: 10, day: 4, dusk: 10, night: 5 } },
];

export function speciesById(id) {
  return SPECIES.find((species) => species.id === id) ?? SPECIES[0];
}

export function biteWeightFor(species, spotId, phaseId, baitLuck) {
  const spotWeight = species.spots[spotId] ?? 2;
  const phaseWeight = species.phases[phaseId] ?? 2;
  const rarityBoost = species.pricePerKg > 40 ? baitLuck : 1;
  return spotWeight * phaseWeight * rarityBoost;
}

export function rollCatchWeight(random, species) {
  // Skew toward small fish; the big ones stay memorable.
  const skew = Math.pow(random(), 1.6);
  return species.minKg + skew * (species.maxKg - species.minKg);
}

export function catchValueDollars(species, weightKg) {
  return Math.max(1, Math.round(species.pricePerKg * weightKg));
}
