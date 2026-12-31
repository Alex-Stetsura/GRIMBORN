# GRIMBORN 0.9.0 · 3D SOLO TEST.107 — seventh ordinary enemy in Necropolis

## Костяной пленник / Bone Prisoner
A distinct old captive physically trapped in a dark rib-and-stone cage, then an agile skeleton with the same skull, torn burial skirt and ankle shackles. Independent native 192px sprites for both forms (32 + 32, including four separately authored corrected front/back action cells), plus authentic 128px empty broken cage debris. Original actual Forest/Cave world actors and existing Necropolis compared at intended display scale before integration; no cart/wheels, no foreign game art, no upscaled poses. Actual native portrait and landscape engine renders show the cage cracking, released skeleton, real lunge, and death, with opaque body and grounded feet.

One actual same enemy transforms if alive at or below 45% of its original HP: a readable 0.78s cracking pose, still damageable, delay while frozen; the old cage drops as brief non-solid debris, same remaining HP/max HP, no resurrection, no duplicate spawn or reward. If killed before transition it dies in the original cage; after release it uses the correct new death snapshot even when no render happened between the phase change and lethal hit. The freed form uses distinct fast running and committed physical lunges, unchanged contact damage, 1.35× original movement speed to express the released body. Lunge warning tracks only until usual .48s lock; actual terrain-clipped marked path and real walking side exit required before release. Swept body collision gives one hit, dash/invulnerability and terrain respected; no stale-target hit, no hidden tracking, one simultaneous lunge maximum. Freeze cancels lunge. Spawn rare 3% final slot after 210s (reduced from 4.5% after matched balance outcomes), cap2 ordinary bodies; no extra budget, no global stat change. Death review uses real lunge description; independent material Foley with an actual distinct iron/bone cracking sound.

## Actual tests
5,700 non-target spawn rolls exact versus TEST.106; 7 ordinary Necropolis species, all existing other pools unchanged. Threshold with real hit at 22/60Hz, same health/one entity/single reward, early lethal and immediate post-transition lethal snapshot, freeze delay and lunge cancel, stationary actual body hit once, walking evasion from committed line, terrain, one active lunge and 36 actual ordinary crowd. 65 original native cells (64 body, one debris), exact source and alpha proof. 14 late species × six distinct material Foley cues and distinct break/lunge check, mute/flood/no RNG. Actual native renders in both orientations. Selected-only 54 regional parts, invalid registration/retry gate, exact eight existing world render/state scenes; original 1,728 ordinary / 161 late / 96 Hungry and 48 Swamp / 33 Forge / 38 Choir art frames remain exact. No real iPhone claim.


## Route verification — eight matched legal routes
Same fixed mobile auto-target/cover/visible warning policy and seed12345678, legal UI purchases with no unspent gold. Two paired budget routes at 4.5% initial slot:

| Actual gold | Exact .106 baseline | .107 4.5% draft |
|---|---|---|
| 1,640 (16 purchases) | WIN 1,906.08s lvl36 10/10 HP210 | died 2,061.76s lvl36 8/10 (155 spawns, 83 cage breaks, 32 lunges) |
| 3,300 (24 purchases) | timed out 2,400s lvl37 9/10 HP208.18/215 | died 2,275.52s lvl32 8/10 (165 spawns, 141 breaks, 28 lunges) |

Both initial candidate routes failed, so the 4.5% slot was rejected. The 3% slot alone was also insufficient; both draft runs died. Reduced only escaped prisoner pursuit to 1.35× (from 1.45×), retaining the actual physical lunge, caged threshold, HP, damage, cooldown, and other regions. Same fixed seeds and actual purchases:

| Actual gold | 3% draft 1.45× | 3% final 1.35× |
|---|---|---|
| 1,640 | died 1,896.52s lvl35 8/10 | WIN 2,038.48s lvl34 10/10 HP169.64/185; 130 spawns, 63 breaks, 33 lunges |
| 3,300 | died 2,229.80s lvl31 7/10 | WIN 1,896.88s lvl35 10/10 HP177.77/215; 142 spawns, 56 breaks, 24 lunges |

Both final legal routes completed with every boss defeated. This supports release of the specific new encounter; it is not universal hero balance or a real iPhone test. No global HP, damage or economy adjustment.
