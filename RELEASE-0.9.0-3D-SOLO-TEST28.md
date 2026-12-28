# GRIMBORN 0.9.0 · 3D SOLO TEST.28

## Readable combat control

An ordinary frozen enemy can no longer generate a new contact attack. Ordinary melee still uses the original pre-movement eligibility and is rechecked at its actual post-movement distance; retreat no longer deals stale damage and entering range does not produce an earlier strike. Boss contact cadence, existing projectiles and fields, rates, damage, HP and normal reach unchanged. During the final .32 seconds a cracked ice cue shows imminent thaw; no artificial immunity.

120 native ice-contact fixtures across 10 heroes × 3 difficulties × 2 frame intervals × 2 viewport sizes; actual thaw restores contact. Tested retreat, approach, boundary, dead bodies, elite, big boss, attacks already fired, fields and visual cue. Paired native fresh Forest Wanderer seed 13497697, zero permanent upgrades: Barbarian non-ice exactly unchanged (1123.96s, 100 hurt events). Necromancer ice priority 1882.92→1871.40s, frozen contacts 1→0, all hits 39→45. Huntress ice priority 1261.72→1474.48s, frozen contacts 12→0, all hits 112→105, low HP time 164.08→28.20s. All three died on both builds; no claim of improved overall clear rate. Rejected broader post-move approach added earlier hits; opted for narrow original cadence. Exact traces in `tests/ordinary-contact-reports`.

## Cave original art

Fungal Infector (type18), original volumetric raster, 72 native states, four directions and four/five independent gait poses. Clear 1.0s windup, cast locked to warning direction and recovery, native 44px. Other 2,736 tested sprite states identical, existing AI and attack properties unchanged.

Fungal Shaman-Healer (type20) has its own original staff-bearing body, 32 independent painted poses, 72 native states, four directions and five distinct gait frames; 44px. Actual 1.15s healing channel and .45s effect, facing the moving ally rather than stale attack coordinates, instant cancellation, recovery. All 2,736 other states pixel-identical including the new Infector, no AI or stat changes. Total 17 regular original raster enemies.

## Verification

101 automated suites on exact integrated source. Controlled Chrome used actual native weapon and enemy functions: frozen contact HP110→110 (1.52s), thaw cue at .24s; thaw actual contact 110→98, retreat at 14.28 units HP110→110. Spore actual 1.0s windup then .44s and one field; moving-ally healing actual 1.15s and .45s, ally HP5→14.6. Both new native bodies and heal visual seen in live canvas. Controlled browser fixtures—not full browser campaign or real iPhone. Exact fresh native route evidence above, no co-op, unchanged original MAIN/TEST2.
