# TEST.155 isolated candidate: upstream western Swamp expedition replay

Baseline root `cf9528e68e5afd9fe8fcd8e4c1436234bb191caa`, no root changes. Candidate only `src/expedition.js` route preparation and a native QA test. No foreign art, terrain/weather/props changes, new save field, unlock, reward or timer change. Not published.

## Genuine route and guards
- The original «Огни на насыпи» route remains exact on missing legacy ledger / zero / even clear count. Existing regional successful returned clear increments are the sole selector; death, abort, timeout never advance it. The odd route alternates on the next genuine clear. Existing `regionalSettle`, offers, risk, wave generation and flame logic are untouched. No new UI or marker.
- Original source/lamps `(400,-983)→(400,-223)→(400,547)→(1200,947)`, native eastern crossing `3:0:-1:2`, risk points `(400,700),(800,700)`. Western route uses real boardwalks in native cells `(-1,1)`, `(-1,0)`, `(-1,-1)` and flows **south to north**, not a fabricated mirrored map. Source/lamps `(-400,1475)→(-400,715)→(-400,-55)→(-760,-840)`, risk points `(-320,-185)`, `(-400,-633)`. The real direct line to the fourth lantern is blocked by actual `bogPool` `3:-1:-1:0`; the alternate route crosses the existing northern boardwalk to go around that obstacle. The three route crossings, direct blocked pool ID, clear radius-45 lanterns, legal player-radius-12 paths (including approach and return), conservative dry-radius-28 carrying corridors and original length budget are validated; on any failed geometry check the original route remains in place.
- Distances of the first/second carry legs remain 760/770; final authored polyline 1022.99997u versus original approx 1023.08u. Existing ceil(length/70) logic yields 15/15/18 seconds on both; cold wick hold 2.4s, wet 1.6× and accepted hit 2.6 loss unchanged. Actual guided path may briefly skirt wet banks; not claiming all actual player movement dry.
- Rejected an initial reverse-west sketch after discovering that the final direct path remained unblocked. Also rejected a second prototype where the first detour anchor was too distant, making the existing proximity guard accept ten instead of the original nine final pursuers. Refined the first waypoint near the second beacon and second waypoint at the real northern boardwalk. **No spawn logic changed:** actual tested both routes naturally spawn 4+4+9=17 accepted enemy actors using existing proximity/geometry logic. This is not a guarantee of count under arbitrary player positioning or RNG.

## Native test
`node --expose-gc tests/swamp-expedition-variation.cjs <exact .155 baseline> /tmp/grimborn-swamp-variation` — 8 cases (390×844 at 22Hz; 844×390 at 60Hz; Barbarian72, Necromancer78, Huntress91, Cursed Knight70 actual walking speed). Controlled native engine test from actual spawn via native `mx,my` input, `updatePlayer` collision/geometry and `Expedition.update`, actual offers/choices/settlement. Deliberately no enemy AI tick to isolate movement/timing; no character stats, time allowance or path teleport. Actual actors still spawned; no human player/real iPhone or complete combat-balance claim. Each case performs four complete objectives and walks back to the real camp: original safe, alternate risky, original risky, alternate safe (32 returns). Both odd/even progression tested death/abort/timeout (48 exits; controlled death/timeout fixtures). Actual cleared result and old-format save export/decode exact; payout74 cumulative each route sequence, `clears=4, risks=2, best=1, clearMask=riskMask=1`. One-time settlement guarded. Accepted native 2.6 hit loss, invulnerable second hit no loss, actual flame exhaustion and relight at the same source, without duplicate wave, exercised on alternate Barbarian both rates. Every carrying step checks exact dry/wet decay and unchanged character speed. Actual old/new first/second allowances15/15 and accepted waves4/4; risky18 and accepted total17. The final branch was followed by the actual dynamic target marker and full 2.4s hold.

Remaining flame after hold (seconds; original→western):

| View/Hz | Hero speed | old | west |
|---|---:|---:|---:|
| 390×844 /22 | 72 | 2.109 | 1.600 |
| 390×844 /22 | 78 | 3.136 | 2.627 |
| 390×844 /22 | 91 | 4.918 | 4.473 |
| 390×844 /22 | 70 | 1.691 | 1.164 |
| 844×390 /60 | 72 | 2.103 | 1.587 |
| 844×390 /60 | 78 | 3.133 | 2.667 |
| 844×390 /60 | 91 | 4.930 | 4.517 |
| 844×390 /60 | 70 | 1.710 | 1.183 |

The western guided path is ~0.5s tighter (slower protagonist still completes natively with a positive margin, no forced relay/reroute), and conservative both actual controlled paths can lose the flame on a hit near the final hold. Relight/retreat remains precisely unchanged. Actual Barbarian sampled full risk route travelled ~5,383→5,818u (portrait) and ~5,379→5,820u (landscape), distinct approach/return; the trial's intentional expiry/relight adds waiting but not distance. The 12-minute run cap is unchanged. This establishes fair navigability, not organic combat success rates. Root may hold for additional genuine combat evidence if desired.

Normal Swamp paired full native state/pixels and existing `tests/swamp-expedition.cjs` PASS at 22/60Hz including prior wet decay, accepted hits, recover, 2.4s guard, safe/risky return/repeat and abort invariants. First/missing, zero and even Swamp ledger and all seven unrelated expedition start snapshots, save/markers and RNG, first-frame native pixels exact against .155 in both screen orientations (20 paired checks). No gameplay RNG changes on original/other routes.

Raw `tests/swamp-expedition-variation-results-156.json`, raw actual sampled trails and exact geometry in `tests/swamp-expedition-variation-156/`, source test records real player motion from spawn. Native proof `390-route-comparison.png` and `844-route-comparison.png` in `/tmp/grimborn-swamp-variation/` combine unscaled native crops and a diagram of recorded actual world positions/native geometry. Enemies static by design, as labeled. Real iPhone still pending.

## Additional predeclared actual combat pair
At the root's request the isolated candidate was also exercised with live enemy AI and combat in a deterministic VM, ordinary `update(.04)` at 390×844, legal directional controls, dash, normal offers, real reward settlement. Same Huntress, Wanderer, default build and seed 12345678 in all cases. Previously earned Forest/Cave/Village Guardian clears were reconstructed through the existing campaign APIs, with archived victory hashes verified by the driver; 2,294 historical credit, 2,100 genuine UI purchases, 194 reserve and equipped earned Ashen Crown. This is a reconstructed test profile, not the user's save. A genuine first safe expedition finished at 34.48s (32 kills), creating the exact persisted odd clear ledger and 223 gold. All four replay runs load that identical serialized save. Predeclared safe pair both succeeded, followed by one optional risk pair, both succeeded. No retries.

| route | old | west |
|---|---:|---:|
| safe | 34.48s, 32 kills, 5 dashes | 37.00s, 31 kills, 5 dashes |
| risk | 57.72s, 60 kills, 8 dashes | 58.72s, 55 kills, 9 dashes |

All replay finishes at 167.11 / 167.11 HP; new route received a real 2.6s flame-drain hit on both safe and risky paths, no relight. Gold after safe 228 (both), risk 252 (both); actual clear ledger 2 and risk flag appropriate. Root independently parsed raw saved states, verified all five wins, exact shared starting save across all four replay runs, seed, clear count and gold. This is one deterministic controller and seed, not physical iPhone or general human/whole-game balance proof. No source stat or route changes following this evidence. Driver `tests/swamp-expedition-variation-earned.cjs`; five archived raw JSON files under `tests/swamp-expedition-variation-156/earned/`.
