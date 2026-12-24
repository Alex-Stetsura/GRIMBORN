# Forest balance / warning readability audit

Source baseline for numerical replay: TEST2 0.8.1a (grimborn-093-audio-recovery). Visual candidate baseline: TEST1 0.8.6 (grimborn-107-forest-integration). No main/TEST2/TEST1 publication or live hourly ledger modification. 

## Actual supported corrections

The scheduled bot's old bossThreats list filtered by the caster's visible body, despite bosses casting at distance <370 and locked geometric zones being rendered even with offscreen casters. At 390×844, logical viewport is 195×422; a Seal Mage at x+180 is offscreen yet its runes centered on player remain visible. Exact original Huntress seed 12555136 replay, 305 rank investment, matches hourly 28:22 (8/9 bosses): 512 encountered offscreen visible-warning events in 5,486 reaction decisions, 28 actual boss-special damage events from offscreen casters, 530.1 HP of 1,603.4 damage (33%). This does not represent game-side hidden polygons: the production renderer draws them.

Game-side visual issue: the original recurring-boss warning outlines are drawn below darkness, weather, particles and weapon visuals. Oscillating alpha can be as low as 0.216 effective outline before darkness. In the actual painted Forest scene with 30 mobs, Seal Mage rune edges are nearly lost. The tiny TEST1-only candidate moves *only* recurring Forest boss warning contour to foreground layer after lighting/weather/weapon effects, retains ground fill, and sets stable/minimum contrast 0.72→0.90 over existing windup. This does not alter any warning duration, shape, hitbox, boss stats, spawn or behavior; excludes Morbius, final guardian, quest/trial bosses, other maps, and impact effects. No duplicate outline stroke. Scope is renderer.js only.

Verified:
- Actual entry 390×844 tests forest-warning-readability.cjs: offscreen caster / visible geometry, layer order, same zones, windup and damage, no render state mutation, non-Forest unchanged.
- forest-warning-seed-parity.cjs: identical 600 actual update frames, 100 renders, 10 state checkpoints (positions, boss state, player HP, loot, save).
- Full production regression PASS.
- Native actual-art preview forest-warning-preview.cjs: assets loaded before render, original faint vs readable violet contours in identical scene with 30 mobs, changed 4,143/329,160 pixels. Screenshot /tmp/grimborn-forest-warning-parity.png. It is not a physical iPhone test or actual gameplay video.
- Production patch forest-readable-warning.patch, renderer only. Regenerate inline play.html from merged index if required.

## Separate bot policy experiment

Optional QA-only BALANCE_BOSS_ZONE_AWARE=1 derives threats from visible zone bounding geometry, including offscreen casters (no advance/granted damage/health/speed). It preserves same standard 0.42s lookahead and ±.2 activation tolerance. Does not fix long timing horizon by itself; candidates still act on basis of visible geometry. The audit instruments observed offscreen-caster damage in both policies; field 'ignoredDamage' means source boss was outside visible-body criteria, not necessarily ignored by the aware bot.

Do not mix learned bot outcome with historical win rates. Full initial 10 and second seed 10 no-meta from 0.7.2 yielded 4/20 total wins. Later T2 0.8.1a earned progression: 4 first-map winners advanced to Cave. Same six Forest stragglers remain 0/6 wins in each round:
- Round1 no permanent ranks, different seed: mean 13:28, 2,157 kills.
- Round2 actual earned 117.5 gold average investment: mean 19:39, 4,410 kills.
- Round3 actual earned 287.5 average investment (235–355): mean 19:15, 4,804 kills.
These are longitudinal values, not causal same-seed comparisons; no Forest straggler has reached the intended 600–800 investment. The isolated 660 menu-purchase fixture does not mint money in progression.

Exact Huntress earned 305, seed12555136, T2:
- Old policy: death 28:22 (8/9 bosses), offscreen source 530.1 HP / 28 hits, Seal Mage 457.2, overall1603.4.
- Zone-aware: death 27:05 (7/9), offscreen source 321.2 HP / 18 hits, Seal Mage 232.0, overall1277.8. Offscreen source -39.4% and mage -49.3%; other pressure rose so survival did not improve. This validates prior bot blind spot but does not support a boss nerf.

Forest Archer and ordinary projectile LOS behavior was separately confirmed in prior cave audit: both cross tree cover, so changing only Archer without consistent projectile design is not justified. No stats or mechanics change suggested. Continue same-seed independent zero/budget fixtures and separate learned policy comparisons.

Exact Morbius earned255, same seed, T2: old 9:34 death (2/3 bosses, 1014 kills) → zone-aware 30:37 death (3/10, 2445 kills). Offscreen source hits2→1, 41.85→21.33 applied HP despite >3× survival duration. Low DPS/stacked bosses prevented victory. No global class stat adjustment follows from this sample.
