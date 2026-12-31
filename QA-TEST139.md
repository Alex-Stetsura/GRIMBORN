# GRIMBORN SOLO TEST.139 — final release audit

This is a test-only checkpoint. The deployed runtime, assets, controls, economy, progression rules and version label are identical to the published TEST.139. No new gameplay or art change.

## Native regression

`node tests/solo-release-smoke.cjs [reference-checkout]`

34 grouped checks passed in one run against the TEST.138 player runtime reference; two additional ordinary raster/runtime and seven hero-specific checks passed separately and are now included in the 43-check runner. See `tests/solo-release-smoke-results-139.json`. This is a controlled Node VM/native Canvas audit, not a physical iPhone test or measured phone FPS.

The older first-three Guardian test compared Canvas command traces rather than pixels, causing two different decoded images to appear identical. It now checks actual body pixels and still asserts all mechanics, victory, relic idempotence. The cross-map proof verifies 24 different actual native phase-render hashes for all eight Guardians without mutating boss state. The 57-ordinary roster audit enumerates real possible ordinary spawn types at minute 15, with 1800 draws per map and isolated crowd reset, not a real crowd rate. Native raster audit checks four orientations each (228 direction cases), at least two distinct walking poses and distinct preparation/release raster in every direction. Original source resolutions 80/112/128/192 and gameplay footprints retained. Two historical hero fixtures now test the approved current direct Malkar threads and Arachnid delayed visible spit; explicit wholly offscreen enemy rejected, all four Arachnid stages, actual dash/attack and weapon windups verified. Ten genuine hero portfolios, signatures, charged ultimates and native Arachnid spit during dash pass.

## Actual solo input audits

`tests/forest-current-classes-audit-results.csv`: 24 routes across all ten classes, 13 wins under different recipes, archetypes and preparation; not a single comparable overall win rate. Locked classes are explicitly QA-unlocked, not changes to player unlock rules. Real root interaction/ranged objective events and available recipe cards recorded. Fresh Barbarian and Huntress win both sampled routes; Necromancer with existing Gravebind + Blades wins one fresh run and both 660-gold Blades routes win. Existing alternate builds also produce wins for Herald, Morbius and Malkar on the sampled seed. No blanket stat boost or enemy nerf.

`tests/campaign-prepared-route-audit-results-139.csv`: Huntress, one shared seed on lands 2–8, actual purchased class and map-mastery ranks. Prepared budget routes win five of seven; Fortress 1260 and Abyss 1440 end in death. Strong Fortress 2320 at same seed wins. This is a fixed-policy playtest, not proof of optimal balance or player skill. An earlier 3090-gold actual Abyss Huntress run won. Existing unlock and reward rules not modified.

App manifest/Apple icons and canonical Pages URL checked; high sharp density, held pointer layout, save transfer, one-time altar payout, audio, all eight expeditions, guardian shifts and recurring terrain pressure pass the listed regression tests. Physical iPhone/Safari responsiveness, subjective visual approval and device performance remain pending.
