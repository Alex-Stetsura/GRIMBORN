# TEST.152 visual candidate — Forest watch sign

Exact TEST.151 baseline index SHA256 `d0f0713c7982bf3e7968e9bec95c33844ffcc0ad21e961acf5ee2d6b307f92e3`; old quest visual SHA256 `b541f12fb2900d6214964ac1bb3c7e26fa44caa8dc6260a8c1bd2a461c7d2b99`; old location visual SHA256 `b5a4a61ec2fc92d413388eca57d1c0512864a4fe6eea3565786b35375d880c36`.

The actual Forest `Последний дозор` approach still had a flat green rectangular banner and an oversized opaque dark ellipse, after seven other sites had received matching native landmarks. No matching existing original broken Forest watch sign was available; borrowing a red Fortress model would be incorrect. New `forestWatchSign` is original small native code-built art in existing `LocationVisuals.paint`, using unchanged first-map wood palette and existing branch/painter helpers; weathered crossbar, dark green torn cloth, original beige distinctive watch glyph, restrained grounded shadow. Existing native 2× `drawStatic` cache and opacity-clipped material patina apply as they do to Forest bridge/log. No external asset, imported art, new geometry, physical prop/collision, movement, animation timing, marker, quest conditions, rewards, encounter, secret or authored existing model changes.

Draw only at the same actual map0 quest anchor inside original 34×44 local envelope. The other seven real quest sites and all eight secrets remain unchanged. The actual Forest bridge and fallen log are the visual anchor; native Huntress and real world are present at the same camera scale. Full compare outside the original local envelope is pixel exact.

## Native proof

- `QA_WIDTH=390 node tests/forest-watch-sign-native.cjs ../gb-release-watch-sign-baseline /tmp/gb151-watch-sign-proof.png` PASS53 actual paired authoritative states, 35 native frame comparisons, unchanged unrelated sites and secrets; exact RNG sequence after each render pair, actual defense quest complete/reward gold35 once, original bridge/log full frame pixel exact.
- `QA_WIDTH=844 node tests/forest-watch-sign-native.cjs ../gb-release-watch-sign-baseline /tmp/gb151-watch-sign-landscape.png`: PASS same counts and constraints.
- `/tmp/gb151-watch-sign-proof-focus.png` viewed: real original flat vs new sign; unchanged original bridge and log at same engine scale, actual Huntress. `/tmp/gb151-watch-sign-proof.png` and `-active.png` show all eight actual regions/active encounters, seven pixel identical. Native crops, not concepts. Original file `/tmp/gb151-watch-sign-before.png` from exact .151.
- Existing `style-reference-lock.cjs` PASS374 exact original references, no rebaseline.
- Existing `side-quests.cjs` PASS eight actual map runs, all original discovery/offer/quest combat/collection/one-time reward/failure and cleanup conditions.
- Actual iPhone/Safari hardware not tested in isolated harness.
- Existing `forest-cache-clue.cjs ../gb-150-baseline /tmp/gb151-watch-sign-forest-clue` PASS (the exact TEST.149 base required by that historical test). Both 390/844 routes, 22/60Hz, actual west/east walking, original all-eight state exact, reward gold20/XP8, no map pin, direct find and no reroll. Initial invocation without mandatory base stopped at input assertion; rerun with exact base verified PASS, no test changes.
