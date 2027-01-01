# TEST.144 Cave damage patterns — controlled native avoidability

Exact isolated `.144` runtime `gb-release-balance144`, manifest SHA256 `bdc6287f145c85ca08a22580651fbfe0467ec9e0b1d3777c7b3f7ab2884c1606`. No production/runtime changes. Native deterministic fixture, legal input through `updatePlayer`, `updateEnemies`, hazard and projectile updates in native order, genuine Cave geometry. Trial positions/health/cooldowns are controlled fixture setup, not an organic full-run replay. No teleport or injected invulnerability on a dodge. 70 cases, 22 and 60 Hz. This tests the recurring fatal sources observed in .142/.143 Warrior routes, not whether all possible overlaps are always avoidable.

## Ordinary Cave Troll ground slam
Actual marker is a 34-unit world-space ellipse projection (34×24.48 on screen), precisely matching native radial damage threshold. Tracks before lock; stationary once solid. Native warning .9s, committed remainder .44545s at 22Hz or .46667s at 60Hz. Test positions in a clear corridor, at legal starting class movement speeds, with real web hazard (30-radius, slow `.70`) where specified. Stand, immediate walking, real dash, dash after `.28s` reaction, and radial retreat before commit all exercised.

| Class / slowdown | walk dist22 / 60 | hit after stand | hit after walk | hit dash now | hit dash after .28s |
|---|---:|---|---|---|---|
| Barbarian 72 | 32.73 / 33.60 | yes both | yes both | no both | no both |
| Barbarian web | 22.91 / 23.52 | yes both | yes both | no both | no both |
| Huntress 91 | 41.36 / 42.47 | yes both | no both | no both | no both |
| Huntress web | 28.95 / 29.73 | yes both | yes both | no both | no both |

Early radial retreat cancels cleanly for both unwebbed classes. Web changes that result: early retreat alone in this fixture not enough, dash remains a real response. Physical wall prevents initial unreachable slam warning. Single slam cannot be evaded by immediate post-commit walking on slower class, even in clear corridor, but actual dash responds in time and retains meaningful class/control differences.

Actual same-enemy second cast after real legal movement: cast interval 4.545s@22, 4.517s@60; original dash cooldown 3.3s fully available at the second warning and commit. Both Barbarian and Huntress dodged both casts at both rates; 0 damage. No same-enemy dash starvation found.

Two staggered native Trolls can pressure resource use: after dodge of first, second committed while dash cooldown remained about 2.62s. Barbarian's late walk still inside circle incurred one hit (11.67 in this fixture); Huntress cleared it. Same exact open encounter layout with earlier radial retreat from first warning avoided both with 0 damage, dash unused, both classes/rates. This proves an alternative before commitment, not universal safety in an arbitrary web/crowd arrangement. Intentional enemy pressure, no evidence of stale targeting or damage outside solid committed marker.

## Ordinary Crystal Sentinel beam
Four standing/walking comparisons at both rates, native reflected ray geometry. Uncovered standing in marked ray hit; walking clear at commitment escaped; covered standing/side movement not hit because reflected ray does not pass through solid wall. Every case matched analytic committed ray width8 (`inside == hurt`). No hidden beam hit reproduced.

## Acid Colossus Acid Salvo (phase I)
Actual map recurring boss spawn and native `caveSlime` sectors, not `acidColossusTrack` or acid-pool tick. Uncovered and genuine wall-covered standing within sector both hit exactly once; real sideways movement from full warning escaped at both rates both layouts. The current native magical sector is not wall-blocked; this is existing semantics, not an asserted universal wall-immunity promise. No damage outside radial marker reproduced; no demonstrated impossibility of counterplay. Cover alone should not be advertised as protection from this specific attack.

## Verdict
The .143 fatal logs are valid warnings accepted inside their geometry after accumulated HP depletion. No local unfair outside-marker hit reproduced; no broad HP/damage/armor or telegraph adjustment recommended. The meaningful strategy distinction is earlier repositioning when multiple Trolls charge, conserving dash for a committed ring if slowed, and leaving clearly marked beam/salvo areas. This is native QA evidence rather than a universal beginner/mobile difficulty rating; real phone testing pending. No new game advice surfaced or gameplay mechanics altered by this audit.

## Reproduction
`node gb-release-balance/tests/cave-warning-walk-audit.cjs gb-release-balance144 gb-release-balance/results-144/cave-warning-walk-baseline.json`. Full raw data plus native runner log in results-144, runtime manifest verifies unchanged. All assertions passed. 
