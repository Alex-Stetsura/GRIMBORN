# Necropolis expedition: alternate physical routes

The existing successful return counter (`expeditionNecropolis.clears`) selects between the original east and an authored west set. An entirely new user still takes the exact original path; successful return, safe or risky, alternates the next expedition; quitting, death, timeout or foreign kill cannot reroll it. Only a valid all-three authored west set is accepted; otherwise the original east route is used. The existing directional expedition status identifies the west, with its normal target pointer and timer. This is not a map-menu option or an additional progression system. No new save field, currency, reward, enemies, damage, art, timing, unlock, secret marker or boss rule. Ordinary chapter play is untouched.

## Native paired test — controlled encounter mechanics

`node tests/necropolis-expedition-variation.cjs ../gb-release-necropolis-variation-baseline /tmp/grimborn-necropolis-variation`

Exact frozen .147 runtime source is the baseline. Actual index load and Native Canvas at portrait 390×844, 22 Hz and landscape 844×390, 60 Hz. Ordinary map and first expedition native frame hashes and complete trace state equal. Test starts existing expedition with real menu, uses collision-checked A* walking through the original engine, real E and seals, and native bound-guard movement; scripted kills after genuine oath release isolate mechanic correctness (controlled defensive fixture, not evidence of combat balance). Four real returns each frequency against the original always-east route; ledger and payouts identical. No additional reward, campaign or relic mutation; same original safe/risk choice, one-time return reward. Death/abort/timeout/foreign kill retain parity and gold, a west abandoned attempt retries identical coordinates, odd count still does not activate ordinary expedition, invalid count falls back, and existing SaveTransfer ledger roundtrips exactly.

| Hz | route | candidate time | old time | candidate distance | old distance |
|---|---|---:|---:|---:|---:|
|22|west risky|116.86s|115.68s|7877.59|7798.32|
|22|west safe|95.82s|91.27s|6385.66|6065.65|
|60|west risky|115.38s|116.17s|7863.60|7920.00|
|60|west safe|94.65s|92.08s|6374.40|6189.60|

The first east and the later even-count east traces/distance/time agree exactly with old. The west is a genuine opposite direction with comparable total travel. Native proof captures existing atlas and double oath before controlled kill. All 2×4 award comparisons agree; expected existing per-return award varies based on first/unique/repeat settlement, with no change. Separate legal-build organic runs remain necessary for balance outcomes; not a physical iPhone test.
