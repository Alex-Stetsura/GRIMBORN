# TEST.158 — one predeclared paired Morbius strategy comparison
Both results are actual losses. No gameplay source edits, no release, no second armor attempt or rerolls. Exact frozen MAIN commit 1073547e4b1e8a10f01769f9e77c29d5a5d926cb, tree 88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3; same verified isolated runtime as prior actual unlock/class run. Native engine 0.04s update loop in VM, current legal input, native offers and settlement; not human or real iPhone test.

## Fixed paired input and sole policy change
Both use exact original obtained-profile.json from genuine blood-trail victory, SHA256 f368038ce42591e9b6adf1d954ae326847daf2465e4b65baf11e5a819af02f58 (not the original class loss's earned settlement). Both raw loadedProfile, startingProfile after legal Nightflock choice, and initialNative objects independently exact equal. Both Morbius, ordinary Forest map0, Wanderer, seed13183510 offset8, no new purchases, no scroll/ultimate, no consumables, same player input controller, root and boss focus UI, same rank/offer logic except one predeclared score condition. Only when real offered card is Armor, current armor<.12, player level≤20 and fewer than two Armor cards already selected, rank above existing priorities. No other change, all actual offered cards selected normally, no forced stats, reroll or seed alteration. Existing legacy simulator text labels numeric ID3–6 'QA unlock' regardless of acquired save; injection removed and actual native hero selection accepted. Source diff exactly two added lines (comment + actual condition). Raw original result SHA256 77da57bea92a73bb89398abff0759f79ae5fd39215741d1cf44bb8925155aebc. No further attempts.

## Actual divergence and outcomes
Identical first five levels and actual choices. At 60s, lv6, identical offered ["Маленький дракон","Броня","Зеркальный лук"], baseline selected Dragon and variant selected Armor. Immediately next offer diverged (lv7 baseline70.48s Dragon/Blood Mark/Hammer vs variant73s Dragon/Poison/Blood Mark; both chose Blood Mark). Variant actually obtained only one armor offer/card in entire run, armor.07; no second armor forced. Later true offers differ, including signature. Thus not an attribution that one armor card alone caused all difference.

| | Original weapon-priority | Armor-priority |
|---|---:|---:|
| Actual result | LOSS 11:22.52 | LOSS 31:37.28 |
| Kills / level | 1446 / 19 | 2142 / 26 |
| Bosses killed / spawned | 2 / 3 | 5 / 10 |
| Final Guardian reached | no | yes, phase I only |
| Dash count | 117 | 308 |
| Alive low HP <30% seconds | 3.32 | 28.28 |
| Final armor/speed/maxHP/regen | 0 / 80 / 162 / .72 | .07 / 80 / 162 / .50 |
| Native settled wallet (original836) | 918 | 1052 |

Variant genuinely survived 1,214.76s (~20m15s) longer and reached Guardian spawn30:00, actually dealt only 968/16,400 (~5.9%) Guardian HP before death and no root phase/cuts. Nine ordinary boss waves were not all cleared: actual 5 recurring kills incl waves1,2,3,4,8; 4 recurring remaining plus Guardian. Do not frame as clear/win or broad new viable build. At 28m full162 HP with130 enemies, 29m143.8 with130, 30m133.6 with131,31m64.2 with130. Final native contact Guardian, recorded center distance23.69u within existing27u body contact condition, HPbefore12.2045/resolved17.391 damage, armor mitigation1.309, no trait on final hit; no stale position/collision mismatch shown by this contact and no claim a safe route was necessarily available then. Strong observable crowd pressure, low clear rate and unchanged speed/maxHP; not proof class-wide insufficient base stats. Both seeds are the same, not an independent sample. No global class stat edits or rerun.

## Actual class attack / signature proof
Both use genuine Nightflock class. Variant:
- All 3,606 actual primary casts matched visible eligible bodies within native range240, max238.899. No invalid/missing.
- 1,705/1,705 Nightflock extra projectile specs matched actual legal visible line-clear target rays within220, max218.286. Distinct from signature, 1,660 accepted hits/24,696.54 damage.
- Actual offered signature Приём: Сторож ночи chosen at12:48.24 lv20 after real thematic raven ranks and partner. Explicit distinct signature projectile specs: 95 physical additional bats, 95 visible target matches (max69.569 within70 recipe), 91 accepted hits/1,185.51 damage. This is native accepted optional ability contribution, not simulated/forced unlock. Total accepted bat damage 103,574.51 across 5,212 hits including primary/extra; boss accepted bat487.04. Guardian reached, root phase not reached. No ultimate because scroll remains locked, no stationary clue trail mistaken for projectile.
- 19 recorded actual innate trait mitigations and genuine native hit-related healing. Observer wrappers only delegate original function once, with unchanged args/fields/RNG. Healing event HP gain includes hit-triggered native side effects; consumed leech budget584.867, measured HPgain614.307 across2105 qualifying hit events (not all necessarily pure leech).

Native settlement: acquired hero remains, no scroll, no changes to permanent ranks/campaign/relic/chart, exact ending/persisted profile. +216 native gold, other ordinary changes best, guardianFieldNotes, kills, awards, bestiaryKills. Variant settled-profile.json preserved separately SHA256 86b0ef9daa95b4d1aa0491454c7f5077fa8910cf5f4b3bfc7a8278aef2a32a34.

## Raw and exact reproduction
results.json SHA256 b159176481de1e641862c56c7fab2b6b48dfb97ffa6629b502a65f9d1cd3327e.
morbius-armor.cjs SHA256 68c39935c7ef1227cf7fa292f0971d3c1ae036f82c2e0df693f71a4c1dd4ad4f; identical balance-sim.cjs SHA256 0a9fb9c446d1460a3b9211147efd38bc1a8bd5380da74aa86bc8015b3917d2a8.
Invocation:
```
MORBIUS_EARNED_PROFILE=gb-morbius-acquisition-158/obtained-profile.json BALANCE_HERO=3 BALANCE_MAP=0 BALANCE_DIFFICULTY=0 BALANCE_SEED_OFFSET=8 BALANCE_AUTO=1 BALANCE_SUSTAIN=1 BALANCE_FOCUS=1 BALANCE_NIGHT_AWARE=1 BALANCE_COVER_AWARE=1 node gb-morbius-armor-158/morbius-armor.cjs gb-echo-arachnid-158/runtime gb-morbius-armor-158/results.json 1
```
