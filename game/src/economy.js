// The ledger itself: creel, logbook, coins, and the daily market quest.

export function makeLedger() {
  return {
    coins: 25,
    creel: [],          // caught, not yet sold: {speciesId, name, kg, value}
    logbook: [],        // every catch today, newest first
    caughtToday: 0,
    kilosToday: 0,
    earnedToday: 0,
    bestToday: null,    // {name, kg, value}
    quest: { text: 'Sell $120 of fish today', target: 120, progress: 0, reward: 40, done: false },
  };
}

export function recordCatchInLedger(ledger, species, weightKg, value, clockText, spotName) {
  const entry = { speciesId: species.id, name: species.name, kg: weightKg, value, clockText, spotName };
  ledger.creel.push(entry);
  ledger.logbook.unshift(entry);
  ledger.caughtToday += 1;
  ledger.kilosToday += weightKg;
  if (!ledger.bestToday || weightKg > ledger.bestToday.kg) ledger.bestToday = entry;
  return entry;
}

export function creelValueDollars(ledger) {
  return ledger.creel.reduce((sum, entry) => sum + entry.value, 0);
}

export function sellWholeCreel(ledger) {
  const value = creelValueDollars(ledger);
  ledger.creel = [];
  ledger.coins += value;
  ledger.earnedToday += value;
  ledger.quest.progress = Math.min(ledger.quest.target, ledger.quest.progress + value);
  let questReward = 0;
  if (!ledger.quest.done && ledger.quest.progress >= ledger.quest.target) {
    ledger.quest.done = true;
    questReward = ledger.quest.reward;
    ledger.coins += questReward;
  }
  return { value, questReward };
}

export function startNewDayInLedger(ledger) {
  ledger.caughtToday = 0;
  ledger.kilosToday = 0;
  ledger.earnedToday = 0;
  ledger.bestToday = null;
  ledger.logbook = [];
  ledger.quest = { text: 'Sell $150 of fish today', target: 150, progress: 0, reward: 50, done: false };
}
