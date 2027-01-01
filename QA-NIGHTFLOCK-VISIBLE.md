# GRIMBORN SOLO TEST.139 — Nightflock direct target correction

## Local defect
Morbius's optional **Ночная стая** archetype uses a new projectile launched from the player, not physical propagation from a first struck target. The original chosen second target could be wholly off the logical viewport despite the ordinary primary direct aim rejection. A closer hidden target could also displace a legal visible one.

The existing direct-aim filter `visibleSoloAim` is now passed to `targets(p,220,[e],1,...)`, before nearest-first selection. Keep the existing 220 radius, every second cast, 50% base damage, full primary cast, projectile speed/lifetime, hit collision and co-op visibility bypass. No other archetype, balance coefficient, map, economy, unlock or reward change.

## Exact paired proof
Against clean TEST.139 source commit `21d6713316e50b47978c43114296be665195c4bb`:

- 22 actual attack/shot-collision pairs: 320×568, 390×844, 844×390 × all 3 difficulty tiers, hidden/visible bodies; graphics low/high; alternate farther visible target; two co-op active-flag cases. Hidden HP was 4988 from the extra bat; now 5000. Primary HP stays 4961.6384; visible target HP stays 4988. Mixed pair: farther visible target now HP4988, hidden HP5000; same projectile damage. Co-op active-flag pairs are exactly identical to baseline, not a network transport claim.
- `nightflock-archetype-parity.cjs`: 90 exact visible native snapshots (10 heroes × three choices × 3 tiers), actual menu selection, start, attack/projectiles, positions, statuses, shots, stats, reward fields.
- Existing `hero-builds.cjs`: PASS 20 archetypes, 10 heroes, three tiers, menu/start/attack/trial lock/evolution.
- Existing `hero-signatures.cjs` with baseline: 20 paths, 30 identical neutral cases, 17 exact signature cost checks.
- Fixed-policy paired 300-second normal combat on Warrior, Morbius QA-unlocked, seed12764594, 660 gold actually purchased, Nightflock with existing blades goal: both survive full HP, level17, recurring boss1/1; kills 576→578, max/current HP185→180 from different offered upgrades, minimum alive HP ratio .97→.96. 300s controlled limit, not a victory or full-run win-rate claim.

## Commands
```sh
node tests/nightflock-visible-target.cjs [candidate checkout] [exact .139 baseline]
node tests/nightflock-archetype-parity.cjs [candidate checkout] [exact .139 baseline]
node tests/hero-builds.cjs
node tests/hero-signatures.cjs [candidate checkout] [exact .139 baseline]
```
Raw proofs in `results/nightflock-visible-target.json`, `nightflock-archetype-parity.txt`, `hero-signatures-parity.json`, `nightflock-opening-{before,after}.json`. All tests execute existing script entry points, deterministic fixed geometry or scripted legal combat; no physical iPhone or network validation.
