# Rare Chapel siege: optional offensive sortie (TEST.170 candidate)

Exact current baseline TEST.169 commit `aa049aca5b14c17b1a660e5dbd7f68e9d558f730`, tree `93e302870a9e0a37c95426fc5c5388a61ab87bff`.

This is one alternative within the existing rare encounter, not a second event or payout. The original timed defense stays exact: 30 seconds, current real chapel health, native local waves, and existing random weapon rank + regional gold. Original 3% one-time rare roll, authored chapel and terrain, enemy roster, default difficulty, and save semantics are untouched.

## Gameplay choice

Only ordinary solo on a native unblocked chapel site with at least one actual clear 62-unit retreat lane (player collision radius 12) offers «ПРОРВАТЬ ОСАДУ». «ОБОРОНЯТЬ ЧАСОВНЮ» remains the original path. In the sortie, the same native raiders follow the player rather than the doors, the existing waves arrive at 60% of their original intervals, and the player must defeat **all** the existing 24/27/30 enemies (actual solo kills, not retirement/foreign kills) within the same 30-second deadline. Then the player must return within 45 world units of the actual chapel with unobstructed access. The HUD shows real kills, remaining time and chapel HP, then actual center-distance to the doors. The chapel is still damageable by native enemies that approach it. Fail if the player or chapel falls, timeout, outside encounter range, exit. Same gold and existing random upgrade rule, no extra currency or rewards. A successfully played sortie can finish early because the player accepts greater personal pressure and must defeat every attacker; no free clock completion. No cooperative/trial/expedition mode changes. The new route uses the already-authored chapel, no new geometry or models. Its inherited 85-radius floor ellipse was misleading for the new 45-unit door requirement, so only the sortie skips that draw; the original defense ellipse, actual chapel body, HP bar and all other event graphics remain exact.

## Paired actual native tests

```
node tests/chapel-sortie170.cjs ../reference-169 /tmp/chapel-sortie170
node tests/chapel-sortie-organic170.cjs /tmp/chapel-sortie-organic170.json
node tests/random-encounters.cjs
node tests/regional-rare-encounters.cjs
node tests/style-reference-lock.cjs
```

First suite loads actual source and native Canvas 390×844 /22Hz and 844×390 /60Hz. Forty default event acceptance samples (20 events x 2) match full actual state/RGBA/next RNG sample. Eight complete original chapel defense routes on its four existing eligible lands (Forest, Cave, Village, Cathedral) exactly match TEST.169 state, actual native default wave/cadence, movement, payout/save, native full-render pixels and RNG. Existing other event paths remain unchanged. The only default offer UI difference is the legal clear-site chapel choice.

Eight controlled alternate routes use native player geometry and movement, real authored local ordinary role routing, real native `hit`/death events, scripted invulnerability and kills to isolate objective/settlement. The original roster is identical in each map; all 24 enemies are killed, no reward until actual legal return, same earned ordinary kill/bestiary increments and persisted profile, no double reward. Default last-wave time26.45/26.35s versus sortie15.95/15.82s, controlled return at16.95/16.75s. Same exact normal reward 60/69/78/105 regional gold and existing upgrade outcome; additional four controlled Warrior/Nightmare completions (27/30, normal gold/reward). Native goal comparison at the same legal hero position records default two ordinary raiders actually moving toward chapel (distance31.27/40.91 at22Hz) versus those same native raiders moving toward the player instead (player-distance86.71/58.41; chapel-distance37.05/52.92); the existing non-raid ghost retains its player pursuit. Native target within chapel contact reduces objective HP in the sortie as well. Pause freezes clock and wave spawning; no early completion, timeout near doors, chapel death, player death, leaving, foreign kill, exit, decline, duplicate completion pay. Invalid blocked sites and other modes retain the exact default choice/state. The original current random encounter/regional pool tests still pass all 20 rewards and 3%, actual regional elite warning lifecycles at both rates.

Native full-frame proof compared the exact same actual sortie scene with the inherited ellipse draw enabled only within the rendering fixture and then correctly suppressed. The temporary flag was restored before simulation, state exact, actual native RGBA differences bounded to the old ellipse envelope: portrait 38,064 changed pixels, landscape 55,771, zero escaped in both. The existing physical chapel, HP and actor rendering are not reauthored. The before/after native route frames additionally show occupancy differences from genuine mob movement. The illustrative side-by-side board uses untouched 844×390 native source frames with labels outside; numbers are from the separate battle test below, **not** screen-recorded caption values and **not** an iPhone screenshot. No added per-frame paint or rendering asset; exactly one existing ellipse suppression gated only on new sortie.

## Separate real normal-engine comparison

`tests/chapel-sortie-organic170.cjs` uses actual menu/base LV1 Barbarian 175 HP, native `update`, native auto-weapon, full enemy simulation, no health/damage modifications, invulnerability or forced kills. The only setup overrides force the rare placement at ordinary run start and suppress unrelated ordinary spawns/boss scheduling. Both alternatives use a predeclared radius46 orbit policy at angular speed1.17, with the run's first actually offered level-up card as choice; sortie returns only after all guard kills. Both alternatives win at both rates, all 24 actual solo kills and three genuine level-up choices. Same gold and unchanged random weapon reward rule; weapon ranks differ with actual run-earned options, not an injected increase.

| View/rate | Route | elapsed | player HP | chapel HP | accepted damage events | actual reward |
|---|---|---:|---:|---:|---:|---|
| 390×844 / 22Hz | Original defense | 30.00s | 148.75 /175 | 78.41 /145 |7 |60 + rank of Edric's Feather |
| 390×844 / 22Hz | Sortie |18.59s |78.60 /175 |131.79 /145 |16 |60 + rank of Exile Compass |
| 844×390 / 60Hz | Original defense |30.02s |156.68 /175 |76.70 /145 |6 |60 + rank of Poison Splash |
| 844×390 / 60Hz | Sortie |18.05s |77.09 /175 |134.17 /145 |16 |60 + rank of Lightning |

The comparison demonstrates an actual difference in where native enemy pressure goes: the offensive choice protects the chapel but costs the hero much more real health, and requires complete kills and returning. This is a fixed-policy isolated encounter, not organic 3% discovery prevalence, whole-campaign balancing, human player, real iPhone or measured hardware performance. No user save accessed, no published build.

## Exact scoped source and evidence
- `src/random-encounters.js`: `3f801de9bef296505c43d244297043ce55f86143ba2f0cc299e59e08d4015f64`
- `src/encounter-visuals.js`: `051ab687324063d18ee476eced3ebf7575bea0c22e70b1227defb3b96a1a8ca7`
- `tests/chapel-sortie170.cjs`: `c13d57a7343df4a315498ec8981697460ba9c4281d78f8be649aa713daf4258b`
- `tests/chapel-sortie170-results.json`: `43ea9d395bdc887f8ddc9d3884589c3952373c15ad0d8c8ee3f65db7bccaf06e`
- `tests/chapel-sortie-organic170.cjs`: `13922577fc4f9dac4d0875204cb5459b4294da1a881cc4ff39c1ae3b601a1dd3`
- `tests/chapel-sortie-organic170-results.json`: `934b09dfc0c1fa597a0d0066fbbd24ebb122eddfd65f2fd4f013951d6d5e0ee1`
