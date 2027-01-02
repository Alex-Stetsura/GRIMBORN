# TEST.171 integration — single-player GRIMBORN

Exact prior local baseline TEST.170: `c040d80d455f1f1600f8e7c2391c7e40695f5099`, tree `72616b238c1b22b7070a63d0ab4603f7898f1497`. Scope is the same native 3D-stylized GRIMBORN single-player. No other game assets, multiplayer changes, held visual prototype or global stat adjustments.

## Integrated runtime candidates

- **Cave expedition — third clear-gated route.** After a successful return on the current difficulty, the player may leave the master at his original lantern, take the guarded archive alone, recover the real journal, then physically return for the master before escorting him out. The same deadline, native archive guard, environment, economy and risk payout apply. Less walking for escort (roughly 3453 versus 6185 units) trades against longer personal route; no extra rewards or guaranteed rare events. `QA-CAVE-SCOUT171.md`: 18 prior exact native world/state/RNG snapshots in both viewports, full old routes unchanged, controlled completion and negative cases, first actual payout 43, controlled equal risk payout 56. Separate predeclared normal-engine real earned Huntress safe run won in 89.68 s, HP155/155, 88 kills; subsequent distinct scout run actual archive guard killed, journal collected, master rejoined at 414.68 s with full HP, then died by ordinary Cave Troll contact at 484.44 s (LV16, 809 kills). No false risk record/reward or replay of that seed. Actual organic full risk victory not shown; the route remains an optional challenging choice. Native controlled board is not phone footage. 
- **Malkar/hero signature targeting.** Signature target no longer acquires a body entirely clipped by actual visible viewport; initial layout/range/LOS preserved, ordinary areas/flight unchanged. Four affected native pairs, eight exact control/restored/partial/full pairs, all 20 signature paths and 30 neutral choices byte-exact. `QA-SIGNATURE-VISIBLE-TARGET171.md`. Root actual candidate rerun of current visible viewport aim matches old output exactly.
- **Fortress cast-iron brazier.** Existing warning arc now conveys the existing 14-unit moving-weight contact radius with one subdued projected stroke, not decorative art or damage change. 36 full native pairs, 12 actual offset contacts unchanged (9.437054 HP), all safe offset/freeze/wall cases remain harmless. Before/after native High frame differences 19357/19182 pixels and zero outside sampled arc plus antialias margin; no new model or claim of exact continuous mathematical arc. `QA-FORGE-PENDULUM-WARNING-WIDTH171.md`.
- **Keyboard ownership.** Pressing movement in pause/upgrade or stale repeats after a state transition no longer re-arm motion on returning to gameplay; fresh keys and touch unaffected. 44 native pairs, 16 stale 2.52 unit moves corrected. Existing mobile lifecycle regression updated to assert no movement key can acquire during upgrade, then uses real KeyQ to still test pagehide stale-state clearing. Actual candidate lifecycle 6 cases passed, held Space and focused HUD source proofs byte-exact; `QA-KEYBOARD-MOVEMENT-TRANSITION171.md`.

## Independent earned balance evidence

`QA-BERSERKER-CAVE171.md`, archived test evidence in `tests/berserker-cave171/`: on exact TEST.170 from prior genuinely earned .158 test profile with 1030 gold, actual menu purchases 915, reserve 115; distinct seed16325380 Cave Warrior. 19:27.52 loss at LV35, 6922 kills, all six spawned recurring bosses defeated (sixth 10218HP). 58 actual Rampage ultimates, 57 dashes, two legal evolutions, 28 DawnWard/13 SilentBell blocks. Death to crystal guard beam after sustained damage; no proof unfair warning. Actual failure settlement +283 -> wallet398, old unlocks intact. Root verified archived SHA sums, 257 source hashes, prior earned profile and receipts. No forced offers or stats, no blanket class nerf/buff, no user save accessed or changed.

## Verification boundaries

All scoped paired result files were independently regenerated in the integration checkout and compared with agent outputs. No physical iPhone/Safari, subjective audio, native iOS install, or real-device performance benchmark. Previously accepted but withheld artwork remains separately held; no performance gate waived. Public release verification must follow successful combined smoke, exact portable package, source closure, remote tree, Pages deployment and actual public browser entry.

Combined release suite: **85/85 PASS** with exact TEST.170 as paired
reference, including the new Cave scout candidate-only test, signature
visibility, keyboard movement, and forge pendulum warning; existing
374-style-reference lock, all old expedition/event/save/mobile checks
retained. Portable source package deterministic: 94 parts, 260 exact
modules, 246543263 decoded bytes, inline SHA-256
11340a20ffc7898c2b7dfb1ae2d2d27c955438c3c0ea663d12e1a33abfda7c17.
Missing part fails closed; 5 bucket parts changed from exact TEST.170.
App source closure 289 files, 245124948 bytes (+3603); identical paths,
13 motion IDs, 27 Guardian parts, 6 recurring and 69 mob packs,
both dynamic registrars. Only index and four source modules differ.
No new art/assets or need for a duplicate native app export.
