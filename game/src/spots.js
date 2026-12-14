// Fishing spots around the lake and the clock that moves dawn to night.
// Spot choice changes cast reach, water depth and which species bite.

export const SPOTS = [
  { id: 'dock', name: 'Old Dock', key: '1', depthM: 2, castBonus: 0,
    blurb: 'Easy perch by the posts', water: '#2e7d9b', deep: '#1d5a76' },
  { id: 'reeds', name: 'Reed Shallows', key: '2', depthM: 1, castBonus: 6,
    blurb: 'Pike and carp in the weeds', water: '#2f8f7d', deep: '#1e6659' },
  { id: 'deep', name: 'Deep Channel', key: '3', depthM: 6, castBonus: -4,
    blurb: 'Trout and catfish below', water: '#27648f', deep: '#173f61' },
];

export const DAY_PHASES = [
  { id: 'dawn', name: 'Dawn', fromHour: 5, skyTop: '#3a5a8c', skyLow: '#f2a65a', sun: '#ffd98a', sunY: 0.62 },
  { id: 'day', name: 'Midday', fromHour: 9, skyTop: '#4a90c4', skyLow: '#bfe3f2', sun: '#fff3b0', sunY: 0.2 },
  { id: 'dusk', name: 'Dusk', fromHour: 17, skyTop: '#4a3f78', skyLow: '#e2703a', sun: '#ffb37a', sunY: 0.66 },
  { id: 'night', name: 'Night', fromHour: 20, skyTop: '#101c38', skyLow: '#2c4470', sun: '#e8eef7', sunY: 0.25 },
];

export function spotById(id) {
  return SPOTS.find((spot) => spot.id === id) ?? SPOTS[0];
}

export function phaseForHour(hour) {
  let current = DAY_PHASES[DAY_PHASES.length - 1];
  for (const phase of DAY_PHASES) if (hour >= phase.fromHour) current = phase;
  if (hour < DAY_PHASES[0].fromHour) current = DAY_PHASES[DAY_PHASES.length - 1];
  return current;
}

export function formatClock(minutesIntoDay) {
  const hour = Math.floor(minutesIntoDay / 60) % 24;
  const minute = Math.floor(minutesIntoDay % 60);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
