# GRIMBORN TEST.156 · earned final Abyss progression

- Exact unchanged engine: MAIN commit `29aea48f78e014fa8c8a44657bc9eb1e2df0ef29`, tree `7a3f1f4d66b0aed51361976c44a2a9fcf62c6652`. Native game logic and menus executed in VM QA harness; not physical iPhone test.
- Verified full archived lineage: Forest→Fortress, real prior Cathedral loss and consolation gold, actual TEST.156 Cathedral victory, actual TEST.156 Necropolis victory. Necropolis raw SHA256 `ad50db57d45026e26541ad688aab5378d1d5a634e2b24a0f04b97c159665b0cf`: prior reserve85 + actual payoff765 =850 wallet; Abyss unlocked and Grave Crown earned. This is demonstrated earned-profile reconstruction, not an exact user's persisted save.
- Predeclared: Abyss (index7) local damage×2, health×2, armor×2 at 120+140 each =780 through native UI. Reserve70; cumulative historical spend5390. Retained existing Silent Bell, which had 18 observed blocks in Necropolis; Grave Crown owned but not selected ( ordinary-only slow, not proven superior). Actual persisted purchases/equip checked. Map7 selected from true unlocked campaign UI and artwork ready; First Ember absent, Abyss not cleared, final scene unavailable, ending null. Init HP199.453125, damage32.7961025, speed91, rate.31, range240. Same Huntress/Wanderer/default, seed12869323, multi/evolution, Survival/Threat-priority controller; no extra late guidance. No runtime edits, stat mutations, extra gold, future relics or forced unlocks. One full intended run, no repeats.

## Actual result

**WIN 33:19.16**, all ten bosses (nine scheduled + final Regent), 8,965 kills, level36, 138 dashes. End HP199.45/199.453125; lowest alive HP ratio56.8%, 0s below30%. Actual Silent Bell absorb events:23, all consecutive activations separated by at least 60 seconds. No controlled comparison or broad hero/difficulty balance conclusion.

Actual settled wallet926 from70 reserve, net +856. Legacy simulator logs raw `Math.floor(gold)` as855; game payout includes 1e-8 epsilon before flooring, actual stored wallet is authoritative. All eight land clears true with one victory apiece; First Ember genuinely earned; no save write failure. No extra campaign unlock beyond final map. Legacy `mapFixtureUnlocked` is a static simulator field (`mapId>0`), not the actual gate; the recorded before/after campaign arrays and native map selection establish legitimate progression.

## Actual final story eligibility

The ordinary victory summary opened the native journal after the native seal cinematic skip. Journal rendered **8 / 8** and a real final choice button. Reading actual `m7-clear` through native story controls rendered all three options:

- Покой · Разбить Печать
- Обет · Хранить добровольный огонь
- Венец · Принять власть Бездны

Final story remained active, all options visible, no error, ending property remained null. No choice or story flag was forced; player agency preserved. Confirms one complete legal route through all eight maps, not every hero/difficulty/seed or mobile device.

## Evidence

- `abyss-earned156.json` SHA256 `4ade83dffb69e1a3df45c7e3293acd2987c375f0ad59ebdac87ca81d65a32fbd`.
- `abyss-earned156.cjs` SHA256 `e2e92943e731e7fef6b155212ff912e2e09575a85555b83dbec1bb8dd76cf1e0`.
- Exact game checkout remained clean.
