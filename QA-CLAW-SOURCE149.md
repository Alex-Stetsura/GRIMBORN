# Arachnid native claw source — candidate for TEST.149

Baseline: exact frozen TEST.148 index SHA-256 `d75ab4945fc82d14d3be2fd3d5a11909ca000d52df47d8f130551062b445b17f`.
No model source, size, hitbox, damage, timing, mutation or cone rule changed.
The true accepted claw reuses existing authored poses, with the local swipe attached to the measured leading claw in each current body. Venom/spinneret pose priority and independent weapon cues remain authoritative.

Final paired runs:
- `QA_WIDTH=390 node tests/claw-source-native.cjs <exact TEST.148>`
- `QA_WIDTH=844 node tests/claw-source-native.cjs <exact TEST.148>`
Both PASS: 205 exact authoritative state comparisons; 128 actual claw source checks and native authored body poses; 128 pixel-identical full world cone/impact cues. Each orientation includes 4 venom-only, 4 web-only/combined, 4 venom+claw priority cases and actual secondary-only fire. The local point table is allocated once, not rebuilt per render.
- `leinad-web-visuals.cjs` PASS: actual spinneret body/threads/impact and particles-off cues.
- `arachnid-spit-dash-audit.cjs` PASS: 64 real form/dash/aim combinations.
- `weapon-visuals.cjs` PASS; `style-reference-lock.cjs` PASS 374.

**Existing non-pass, not changed:** `leinad-web.cjs` line 8 fails on both exact TEST.148 baseline and candidate because it expects every actual shot origin to be the old fixed `p.x-12,p.y`. The current approved spinneret uses a form-specific actual origin. Neither this historical assertion nor the live web physics has been changed. The new paired actual native web tests compare the real origins, pose and effects in the current build, without weakening that historical test.
