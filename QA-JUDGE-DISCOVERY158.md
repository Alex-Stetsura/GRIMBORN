# TEST.158 legitimate Nightmare Judge discovery (unlock only, no trial run)

Exact current snapshot 1073547e4b1e8a10f01769f9e77c29d5a5d926cb/tree88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3, frozen `gb-arachnid-158-base` index/external scripts/harness. This is separate ordinary Nightmare prerequisite, not a campaign Guardian victory, no trial started, no game source/user account save/publication change. One predeclared seed12764594 offset4, Huntress/default existing genuine earned profile, Forest, Nightmare. Prior direct roster gate audit `QA-ROSTER-TRIAL-GATE158.md` found no legitimate archived Judge key. Parent authorized this one discovery route.

## Earned profile/purchases
`tests/equal-echo-warrior-157/equal-echo-warrior-results.json` SHA838d5de2d1a2872a59efb2d7d03677fc23c7f8e387c336a8446b4e532f538a5d, `results[0].persisted` actual prior earned campaign profile (all eight genuine Guardian clears; no roster key). Load exact JSON into isolated native save storage. Existing class ranks: ranger damage3/HP2/regen2/armor2, other Ranger stats zero; global damage3/health3; already possessed/equipped silentBell. No new permanent-stat ranks or free gold. Actual native locked `openChallenges` checked and `trialBegin('dash',false)` refused. Actual native shop offered both items and `purchaseItem` verified each receipt/write: mapChart 90 (926→836), Morbius scroll500 (836→336), both actually persist, no other purchase. Actual hero selection2, map selection0, Nightmare selection2, `startNormalRun(false)`, ordinary run with p.lv1/p.xp0/no challenge. Legal multishot goal via actual pause UI. Previous fixture accounts not used.

One setup-only assertion mismatch before loading VM (wrapper patch marker was off one space, no gameplay or purchase took place; corrected before actual one run). Actual route used existing fixed engine input controller, plus predeclared chart-only objective bearing: actual `pause()` → pause map tab → `atlasZoom(true)` → native `drawAtlas` and actual currently rendered question marker every five seconds; bounded local 16-dir movement progress score with existing avoidance/terrain checks. No global future path, no teleport, no forced enemies, damage, cards, RNG, stats, key or ability charge. After actual native Judge spawn stop chart route objective and fight existing on-screen pressure with native dash and scroll ultimate. Predeclared stop at persisted key/death/900s, before Guardian; no second route, no trial. VM simulation 390×844, native logical world units 195×422; 25Hz and .28s controller reaction; not real phone/browser.

## Actual successful discovery
- 41 chart checks in actual paused atlas, all rendered actual `?` glyph (82 drawing callbacks); original position(0,0), initial marker distance17000; last paused observation at201.04s distance189.50. Actual ordinary movement reached native spawn threshold at202.56s player(16929.606,-17.053), marker distance72.430 (<75), lv7,195/195HP. Actual Judge HP5460.
- Native recurring first boss defeated183s; actual Judge phase II211.40s (remaining3585.826), phase III222.96s (remaining1726.193), five native warning casts,138 accepted Judge damage events, applied5460 total. No scripted position/HP changes. Actual native death of discovery enemy at228.76s (3:48.76), player195/195HP lv8,279 kills,2 actual legal scroll ultimates and6 dashes. Native key listener sets/stores `challengeUnlocked:true`; run loop stops immediately after this tick.
- Actual 7 legal level-up choices: 5 multishot,1 accelerated projectiles, actual Тайная очередь evolution at218.64s. All offers and choices retained in raw. No player HP loss events or death; minHP ratio1. This one traversal/seed/profile is not proof of general difficulty fairness.
- Raw `discoveryOutcome:'key'`, `win:false`, `death:false`, `timeout:false` (not a Guardian settlement). Legacy generic console labels any non-win/non-timeout `DEATH`; that label is not actual death and must not be used. Actual key result is authoritative.

## Native save parity
Archived profile `challengeUnlocked:false`; after actual purchases false; at native Judge death true; final in-memory save and actual localStorage persisted data identical to key write. All three roster reward flags remain false. Campaign victory counters unchanged (all eight1), permanent ranks, equipped relic and unlocked map/scroll unchanged from purchased profile. Gold remains336; no artificially settled ordinary campaign payout. Differences after purchases limited to actual kills0→279, achievements[]→[0,1], bestiary kill records, `challengeUnlocked:false→true`. Actual result is now a valid isolated earned-save basis for one separate native roster trial if approved. `judge-earned-profile.json` is exact persisted JSON object serialization extracted from raw, not a fictitious account. No user account save changed.

Reproduce one run from snapshot (do not repeat for a favorable result):
```
env EARNED_PROFILE_ARCHIVE=<exact archive above> BALANCE_DIFFICULTY=2 BALANCE_MAP=0 BALANCE_HERO=2 \
 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 \
 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 BALANCE_SEED_OFFSET=4 \
 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=multi AUDIT_GOAL_FOLLOW=1 AUDIT_NO_BUDGET=1 \
 node /tmp/gb-roster-trials-158/judge-discovery.cjs <snapshot> /tmp/gb-roster-trials-158/judge.json 1
```

SHA256:
- `judge.json` af796d08868eb67e284625a10d45b0a385128509ff00a8c118aacdb920e7a130
- `judge-discovery.cjs` e68fdefb0d2daf19d3f3cc1bdd65155d61fe1516a6aa96f7f1ed92c950412688
- `judge-earned-profile.json` 226e0a477060099d118b754a408fd4c80ed83f3494250352791cb2dddedb709d
