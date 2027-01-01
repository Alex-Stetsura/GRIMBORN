# TEST.158 distinct Cursed Knight no-heal class comparison — Witch remains locked

Exact runtime from commit 1073547e4b1e8a10f01769f9e77c29d5a5d926cb/tree88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3, frozen `gb-arachnid-158-base` snapshot (257 paths). One predeclared distinct class attempt only, no Huntress retry. Original genuine Huntress failure preserved `QA-WITCH-NOHEAL-TRIAL158.md` and `witch-trial.json` SHA786c5f0439484cbe10b1c0dfb8f7a155096dd234e09106d1d764def1bdfe896c. This alternate starts from exact **pre-loss** native Knight-earned profile `cursed-knight-earned-profile.json` SHA23264017919a12d3ec901b074e9e074440513d879234c4f5bf016b41b9500ebf; neither loss is overwritten or rolled into the other. Source/user account unchanged, isolated profile only, no publication. Actual prior native solo trial unlocked Knight ID5; genuine archive flags4/5 true,6 false, gold1380, no Knight class ranks, same global earned rank3 damage/HP, map, scroll, silentBell. No new purchases/ranks/relic changes. Historical harness fixture label auto-true for ID5 replaced in report only with false; actual native `heroUnlocked(5)` and actual `selectHero(5)` verified, no injected condition.

## Exact native rules, predeclared distinct class strategy
Native `openChallenges()` and `trialBegin('noheal',false)` start Cursed Knight/default Forest/Warrior, lv1 XP0 and actual native no-heal HP setter; no weapon-path/archetype plan. Same seed12764594 offset4 to compare two true class routes, not cherry-pick seed. Knight has base190+earned global30=220HP, damage28.75, speed70, rate.63, range138, innate armor .16, front-directed shield trait, actual native scroll bastion mitigation. Existing rules allow weapons and maximum HP boosts but no current HP recovery/revival, actual pool filters out regen/vamp cards. Predeclared actual ward2 and armor≥.35 preferred then blades rank/evolution; afterwards speed3, armor≥.4, shadow step2, bone shield to5 and real Цитадель костей if offered, gust3, strength/rate. Real card choices only, no reroll or forced ranks. Existing reactive hazard/collision steering and legal charge native scroll bastion. Test-only HP observation after every engine update/actual card/hurt, actual native ward/silentBell, front-shield flash and cone, projectile intercept, bastion active incoming events. No state/counter/HP/setter/damage/RNG modifications. VM390×844 simulated viewport,25Hz,.28s reaction; not physical phone. One attempt, cutoff2400s, stop after actual outcome, no further attempts.

Reproduce from snapshot:
```
env EARNED_KNIGHT_PROFILE=<exact pre-loss cursed-knight-earned-profile.json> BALANCE_DIFFICULTY=1 BALANCE_MAP=0 BALANCE_HERO=5 \
 BALANCE_TRIAL=noheal BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_SEED_OFFSET=4 \
 AUDIT_ROOT_AWARE=1 AUDIT_NO_BUDGET=1 node /tmp/gb-roster-trials-158/knight-noheal-trial.cjs <snapshot> /tmp/gb-roster-trials-158/knight-noheal.json 1
```

## Genuine result (both distinct failures retained)
DEATH 1744.56s (29:04.56), level40, kills11785, 8/9 scheduled bosses defeated, ninth Ash Executioner remained9469HP, actual Guardian did not spawn. Final raw HP−.34/max305, min positive HP ratio .050, 624.68s below30%, 41 accepted damage events consumed original220 HP. Fatal actual warned elite Кровавый разлом (before HP15.321, resolved15.666); source event shows warning, does not prove a safe path or stale hit. Late HP25m74.4,26m74.4,27m60.5,28m39.2,29m15.3 then lethal. 152 real reactive dashes/101 native bastion ultimates. Three legal evolutions Клинки жнеца, Чумной котёл, Ураган; ward3, armor1, speed1, four maxHP upgrades. Actual armor offered lv38 and taken; ward selected lv3/6/24; speed selected lv30. Bone Shield actually offered lv4/9 before blades completed; chose poison at those early offers, no later Shield selection; zero Shield projectile intercepts. Do not claim projectile Shield protected this route. Final armor .23, speed73.5, damage33.0625. No blanket class/trial nerf suggested from two distinct class losses on one seed; challenge success under these profiles unresolved.

## Genuine no-heal and innate defense proof
43,694 observations at native update/card/hurt boundaries; absolute HP never increased, zero positive increase sum, no violations. Exactly four actual legal maxHP boosts without any current HP increase:
| Actual card and maxHP change | Current HP before and after (exact same) |
|---|---:|
| Закалка 220→240 |109.8581133972884|
| Закалка 240→260 |100.9995405972884|
| Живучесть 260→285 |74.39543691728841|
| Закалка 285→305 |74.39543691728841|

Initial earned passive regen stat .15 numeric, did not actually heal; zero offered regen/vamp cards on39 actual screens (117 cards), zero selected regen/leech, flask/shop/revive events0. Actual ward42 blocks, silentBell13 activations. Four actual innate front-shield triggers (observed classTrait flash changes after accepted hurt, minimum source facing dot .706, above real required .45, no cone violations). Five accepted damage events during actual bastion state, not independent numeric mitigation A/B. 101 legal native bastion ultimates total. Total actual applied hurt220, exactly original current HP, overkill explains raw negative HP at death. `failed:false` means rule honored; `completed:false` due death, `reward:null`. Witch hero6 remains locked.

## Native save/reward parity
Isolated pre-loss native profile gold1380; actual run total430, native loss86, earned344; final wallet1724. All campaign victory counters unchanged (Forest3, other seven1). `save.challengeHeroes` and actual persisted exact `{4:true,5:true,6:false}`. Actual ending profile and actual localStorage persisted profile structurally exact; differences limited to native ordinary kill count, bestiary, one achievement and normal failed payout. Standalone `knight-noheal-failed-profile.json` exact persisted JSON serialization is the alternate failed branch, **not merged** with prior Huntress failed outcome. No user account save changed, no further trials in this lineage per parent instruction.

SHA256:
- `knight-noheal.json` 338261d57bd3e67c780b4f0b9cbde7fe3bc9febec7889cbf4477da27d92ed4db
- `knight-noheal-trial.cjs` 26ca0a38812c70f1deee6d635bcf55c06eb6986350c164dad6403c674a598401
- `knight-noheal-failed-profile.json` 6021e63c5db5181923182895887dfb71af39f39936582bb8b225dcd31ea57031
