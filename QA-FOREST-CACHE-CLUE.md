# Forest: physical clue to the existing hidden cache (TEST.150 candidate)

The first run and all other lands remain exactly unchanged. After a genuine Forest clear and valid existing `campaign.victories[0]`, the old one-time cache is hidden under one of two real tree roots on either side of the existing wooden crossing. This is not a map-menu option or an additional treasure. A small optional engraving on the real bridge plank is visible only nearby and in line of sight. E within 31 reads a local bank/tree clue; no compass/status, atlas marker, automatic discovery or reward from reading. Direct find without reading remains valid, original 115-unit discovery gate and original E/claim/reward apply. Death/abort do not change the route counter. Both authored lanes must be valid, otherwise original cache remains. No save schema, random rolls, art asset, combat, economy or additional progression change. Explicitly disabled for challenge/expedition/echo/co-op, existing Cathedral clue untouched.

## Controlled native paired QA

```
node tests/forest-cache-clue.cjs ../gb-release-forest-cache-baseline /tmp/grimborn-forest-cache
```

Exact frozen .149 baseline. Actual index load and Native Canvas at 390×844 22 Hz and 844×390 60 Hz. All eight first-run exact runtime state and Canvas hash, first Forest cache actually walked and opened via E for exact old payout. Genuine solo Guardian kill/settlement controlled at minute 30 increments existing victory total. Both real roots then approached through actual A* walking from spawn, the visible real bridge, authored legal bank routes and E. Same exact 20 gold +8 XP and complete final-Guardian settlement against the old cache. Both cache endpoints clear at radius42, path r12; evidence of no geometry intersection. One occluded dry-bank point within 110 units actually has blocked LOS, denies inspection, and direct `draw()` hash remains unchanged. Clue inspection leaves gold, XP, save and discovery unchanged, with map or without; no secret/mark atlas point until original discovery. Direct no-clue route still succeeds. Abort/death leave selected cache stable; malformed victory count falls back. After genuine clears, all other maps still state/Canvas exact.

| root | x,y | shortest tested native geometry path from spawn | distance bridge→root |
|---|---|---:|---:|
| western tree | -3829,2672 | 4960.14 | 271.12 |
| southern tree on east bank | -3417,3046 | 4724.10 | 300.74 |

Shortest tested paths within 4.76% relative difference, actual walked path via bridge 5179–5399 (west fixture includes extra blocked-LOS detour). Both views same roots and geometry, actual E on marked plank and tree. The first arrow-like visual attempt was discarded after native review; final engraving is four muted physical tally cuts in the bridge wood (no arrow). Entire native suite rerun PASS after that rendering-only change. Proof files show original cache vessel art because the separate .150 visual audit upgrades that branch independently; no cache-vessel rendering was touched by this patch. Physical iPhone remains untested. Historical `forest-replay-commission.cjs` intentionally compares whole old `sideSecret` state after victory; do not treat its now-intended cache-coordinate difference as a regression or weaken unrelated parity assertions. This new test explicitly proves all other state parity and unchanged reward/Guardian results.
