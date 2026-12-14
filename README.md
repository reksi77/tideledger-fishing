# tideledger-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/reksi77/tideledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/reksi77/tideledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tideledger — Dawn Market Fishing.** A complete little fishing day on a dawn
lake: charge and release to cast, read teasing nibbles against the true bite,
then fight the fish on line tension — hold to reel, ease off when it surges,
or the line snaps. Three spots (Old Dock, Reed Shallows, Deep Channel) and a
clock that runs dawn → midday → dusk → night change which of the six species
bite, from Sun Perch to the rare Ledger Koi. Every catch lands in the day
ledger with its weight and market value; sell the creel at the tackle shop,
complete the daily quest, and upgrade rod, reel and bait — each tier really
changes cast reach, tension headroom, reel speed and bite luck. Keyboard and
mouse, all art and sound synthesised in canvas/WebAudio, no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

How to play: hold **Space** or mouse to charge a cast, release to throw.
Watch the bobber — small dips are nibbles (pressing scares the fish); press
only on the big dip with the red **!**. Then hold to reel and release during
surges, keeping the tension meter out of the red and off the slack.
**1/2/3** change spot, **←/→** aim, **L** logbook, **S** tackle shop & market.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/src/main.js` | Game state machine: cast, bite, fight, land |
| `game/src/species.js` | Six species: size, price, strength, markings, bite tables |
| `game/src/spots.js` | Three spots and the dawn-to-night clock |
| `game/src/tackle.js` | Rod / reel / bait tiers and their real effects |
| `game/src/economy.js` | Creel, logbook, coins, daily quest |
| `game/src/fish-ai.js` | Bite sequences, surges, tension physics |
| `game/src/render-water.js` | Sky, hills, water, dock, angler, reeds |
| `game/src/render-fish.js` | Species-accurate fish drawing, bobber, splashes |
| `game/src/render-hud.js` | Counter, day ledger, tension meter, shop/log overlays |
| `game/src/audio.js` | Synthesised WebAudio: plips, bite ding, reel, coins |
| `game/src/input.js` | Keyboard + mouse verbs |
| `game/src/random.js` | Seeded RNG for deterministic states |
| `game/src/shots.js` | `?shot=cover\|cast\|log\|shop&seed=` screenshot states |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Local static server for `game/` |

---

<sub>Entered on [make.fun](https://make.fun/?ref=t3nmdwvx&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
