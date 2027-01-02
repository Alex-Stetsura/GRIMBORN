# TEST.170 candidate — Cathedral organ pulse warning at physical cover

Reference: exact TEST.169 local commit `aa049aca5b14c17b1a660e5dbd7f68e9d558f730`, tree `93e302870a9e0a37c95426fc5c5388a61ab87bff`.

## Reproduced defect

The ordinary Cathedral organ enemy type50 creates a real expanding pulse at radius18, speed95, maximum142, swept half-width8. Its one angular safe gap and actual physical line-of-sight remain committed after the tracking phase. The old warning drew its outer boundary in 38 sampled angular segments, but deleted every segment if a solid wall was encountered anywhere on the ray at full radius142. Thus a distant wall erased the visible warning **on both sides** of it, even though the real pulse could still damage a player before the wall. Existing physical cover correctly stops the actual pulse, so changing damage would be an unjustified gameplay nerf.

Actual native Cathedral wall `5:1:1:0` starts at y1072; controlled caster at (1045,964) and legal player at (1045,1029) distance65, with direct visible path and the wall 108 units away. In the native locked warning pose the angular sector around the player is entirely absent. The native advancing pulse inflicts 6.543995425228786 HP through no wall (correct real hit) in that apparently unmarked sector. A legal 17-unit walk toward the wall after lock leaves the player at distance82 and reproduces the same real hit; diagonal case similarly occurs on caster side 111.17 units from the wall. The actual safe gap is unchanged and legal sideways walking into it avoids the pulse. This is a true geometry warning omission, not evidence that native damage is unfair by itself.

## Narrow correction

`src/late-species.js` changes only the existing type50 warning draw branch. Keep the existing 38 angular ray samples, one physical `firstBlock` query each, existing line style/width/gap and arc construction. For a warning sample whose ray intersects solid cover at full radius, clip its existing arc to the wall's sampled near boundary instead of discarding it. No drawing past that midpoint's first wall. Do not draw a clipped radius smaller than the real initial pulse's minimum swept extent (10). The existing midpoint approximation is retained; not claiming geometrically exact clipping of every sub-angle or a new outline mesh. The live wave, old visible portions, gap boundary lines and unobstructed warning stay exactly the same. No new shape, asset, particle, additional per-ray query, palette, render loop, cooldown, stats, damage, path, or enemy AI; the existing 38-ray/arc worst-case budget remains (some formerly omitted warning arcs now draw, only while warning). Device FPS is not measured here.

## Paired actual native engine tests

`node tests/cathedral-organ-cover-warning.cjs <exact TEST.169 checkout>`

88 actual source rows / 44 pairs, 390×844 and 844×390 ×22 and60Hz, six real native type50 casts per combination. Test loads actual index source VM and registers native player:hurt/enemy:attack, spawns real enemy and performs actual updatePlayer/updateEnemies frames, tracks legal walking within geometry, captures the real warning and every live wave draw command. Under controlled fixture initial positions, tests prove stationary exposed wall hit, locked legal walk to82, diagonal exposed hit, legal walk into gap, open hit/gap. Exact actual gameplay path, accepted HP/attack/timing, RNG, economy, save, live rendering and resolved warnings in all 24 pulse pairs; exact unobstructed warning, all previously visible arcs, rest of draw commands and true safe gap. The real blocked segment now appears at the midpoint ray's first wall rather than disappearing (e.g. 108.0546 rather than absent). Existing unrelated native warning controls across maps3–7 (type45/47/49/52/54) 20 pairs exact. Candidate-only invocation passes. Existing `tests/late-species.cjs` passes full native broad regional suite at both rates, including prior actual wall-cover protection fixture. No user save accessed or changed.

Compact actual per-row results `tests/cathedral-organ-cover-warning-results-170.json`; independent raw exact native per-frame proof SHA256 `8108bcfe4303cd86cc00c17d23232272fdf7c742f1b65dbe123f8aaff0cf49ae`.

## Native-source render proof

`node tests/organ-warning-native-proof.cjs <exact TEST.169 checkout> <new output directory>` captures actual high native Canvas frame at same controlled caster/player lock state, before vs candidate, in both orientations. Exact gameplay snapshots; 546 changed pixels portrait and 553 landscape (actual warning segments); old and new frames inspected visually. Original art/terrain unchanged, only dashed warning boundary continues along near wall. These are native engine source render frames, not a browser or iPhone screenshot. No device performance claim.
