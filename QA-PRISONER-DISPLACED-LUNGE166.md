# Necropolis · displaced Bone Prisoner lunge (TEST.165 baseline)

Baseline f41c366249b78e24c8406f49259cb778cceebddf; exact current source. Isolated candidate changes only `src/bone-prisoner.js` and adds paired test. No stats, damage, existing warning length/lock, range, cooldown rules, forms, rendering, spawn, currency, reward or profile fields were edited. Existing valid scope (type 58 non-big, Necropolis, not Morbius fight) remains unchanged.

## Reproduction and correction

The freed Bone Prisoner stores a committed start/end line and interpolates its body along that line. A real accepted Gust can push it after commitment or while lunging. The previous interpolation interpreted the displaced body as its current point and moved it back to the old line plus the intended next step, converting that correction into an oversized physical sweep. This negates the actual push and can damage despite the physical displacement. A warning that is still tracking may correctly re-plan from the new physical origin; preserve this behavior. When already committed, an external position deviation beyond numerical tolerance now cancels the displaced action with existing short retry/recovery semantics (same branch as obstruction) rather than snapping/attacking along an obsolete commitment. After recovery the same mob can prepare a fresh attack with its current body origin.

| Actual Gust push | 22Hz old maximum one-tick lunge | 60Hz old maximum one-tick lunge | Corrected in both |
|---|---:|---:|---|
| During committed warning | 68.2727 | 63.0333 | Obsolete action cancelled, 0 displacement-driven lunge/hit |
| During active lunge | 68.2727 | 63.0333 | Obsolete action cancelled, 0 displacement-driven lunge/hit |

Intended per-tick caps are 8.2727 and 3.0333 respectively, from existing 182 units/second. Actual push 60; the old action hit once for approximately 7.48 HP, the corrected action hit zero times. Both runtime orientations reproduced the same behavior; Gust still damages the living mob (38.1567 → 32.3932 HP in the displaced cases), and no economy/profile changes. A stationary player still receives the original single hit; actual walking after lock evades; early push still re-plans and the original attack stays effective. A fresh legal warning after cancelled recovery was asserted against the new native origin.

## Evidence and bounds

`node tests/prisoner-displaced-lunge.cjs <exact TEST.165 baseline>`: 40 actual-source fixtures, 20 matched before/after pairs (390×844 and 844×390 × 22/60Hz × five scenarios). 12 paired unaffected scenarios exact; eight displaced cases corrected. The ordinary pause/build menu chooses Gust as recipe focus, then the actual rendered three-card upgrade menu is used to select its legal rank-1 card. The controlled test explicitly arranges spawn and time, triggers the ordinary damage threshold via the real hit path, disables unrelated basic attacks/spawns, and places the actors in a checked open corridor. Weapon displacement is via actual `updateWeapons`, not simulated coordinates, and damage is captured by `player:hurt`. This is a controlled native JS-engine test using the real index source and menu handlers, not an organic earned playthrough, real browser GPU test, or physical iPhone test.

Existing bone-prisoner native test's behavior/art sections also passed: real threshold, unchanged health/reward, physical lunge, walk escape, freeze, cover, 36 active mobs + two freed prisoners with one physical lunge, 64 existing authored cells and one debris cell. The historical spawn-roll comparison in that older test was omitted because its old Git object f2b0fb6 is not present in the checkout (not claimed passed). Current spawn-rule file is byte-identical to TEST.165. No art assets or draw paths changed.

- Source SHA256 `44b2e666ca35cfa5e8c063265de3209bc24d6c936c0bc425a45a01d51e7859fa`
- Paired test SHA256 `5e5dabf2eed9d9bc82382edd7c2733adbcc2a087ad4f3c87ddd33b65aeb0935c`
- Raw output SHA256 `9a33c0397992dccdfb4461dfcdea971cef47052f9d84d782f44c0bd428f1d6ac`
