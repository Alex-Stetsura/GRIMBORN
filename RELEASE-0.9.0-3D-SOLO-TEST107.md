# GRIMBORN 0.9.0 · 3D SOLO TEST.107 — seventh ordinary enemy in Necropolis (candidate)

## Костяной пленник / Bone Prisoner
A distinct old captive physically trapped in a dark rib-and-stone cage, then an agile skeleton with the same skull, torn burial skirt and ankle shackles. Independent native 192px sprites for both forms (32 + 32, including four separately authored corrected front/back action cells), plus authentic 128px empty broken cage debris. Original actual Forest/Cave world actors and existing Necropolis compared at intended display scale before integration; no cart/wheels, no foreign game art, no upscaled poses. Actual native portrait and landscape engine renders show the cage cracking, released skeleton, real lunge, and death, with opaque body and grounded feet.

One actual same enemy transforms if alive at or below 45% of its original HP: a readable 0.78s cracking pose, still damageable, delay while frozen; the old cage drops as brief non-solid debris, same remaining HP/max HP, no resurrection, no duplicate spawn or reward. If killed before transition it dies in the original cage; after release it uses the correct new death snapshot even when no render happened between the phase change and lethal hit. The freed form uses distinct fast running and committed physical lunges, unchanged contact damage, 1.45× original movement speed to express the released body. Lunge warning tracks only until usual .48s lock; actual terrain-clipped marked path and real walking side exit required before release. Swept body collision gives one hit, dash/invulnerability and terrain respected; no stale-target hit, no hidden tracking, one simultaneous lunge maximum. Freeze cancels lunge. Spawn rare 3% trial slot after 210s (reduced from 4.5% after matched balance outcomes), cap2 ordinary bodies; no extra budget, no global stat change. Death review uses real lunge description; independent material Foley with an actual distinct iron/bone cracking sound.

## Actual tests
5,700 non-target spawn rolls exact versus TEST.106; 7 ordinary Necropolis species, all existing other pools unchanged. Threshold with real hit at 22/60Hz, same health/one entity/single reward, early lethal and immediate post-transition lethal snapshot, freeze delay and lunge cancel, stationary actual body hit once, walking evasion from committed line, terrain, one active lunge and 36 actual ordinary crowd. 65 original native cells (64 body, one debris), exact source and alpha proof. 14 late species × six distinct material Foley cues and distinct break/lunge check, mute/flood/no RNG. Actual native renders in both orientations. Selected-only 54 regional parts, invalid registration/retry gate, exact eight existing world render/state scenes; original 1,728 ordinary / 161 late / 96 Hungry and 48 Swamp / 33 Forge / 38 Choir art frames remain exact. No real iPhone claim.


## Route verification — still candidate, not published
Same fixed mobile auto-target/cover/visible warning policy and seed12345678, legal UI purchases with no unspent gold. Two paired budget routes at 4.5% initial slot:

| Actual gold | Exact .106 baseline | .107 4.5% draft |
|---|---|---|
| 1,640 (16 purchases) | WIN 1,906.08s lvl36 10/10 HP210 | died 2,061.76s lvl36 8/10 (155 spawns, 83 cage breaks, 32 lunges) |
| 3,300 (24 purchases) | timed out 2,400s lvl37 9/10 HP208.18/215 | died 2,275.52s lvl32 8/10 (165 spawns, 141 breaks, 28 lunges) |

Both candidate deaths were existing Sarcophagus Guard tomb-slab attacks, not new lunges; still, both fixed-route outcomes are worse, so not an acceptable proof to publish yet. Trial reduction to 3% rare slot on Necropolis alone, unchanged physical movement and actual attack, other maps and budget unchanged; repeat both legal candidate runs. Native physical counterplay and all previous regressions pass; final package not rebuilt for 3% trial. Do not merge MAIN or claim finished balance before evaluating outcomes.
