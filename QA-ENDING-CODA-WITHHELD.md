# GRIMBORN – final choice physical coda prototype (held)
Baseline: archived exact TEST.157 commit 2f61a714ef563074f8232ffd7a50028995d123b6.
Candidate: isolated thin overlay at gb-ending-coda-candidate, not merged or published.
Only production diffs: index.html (insert script), src/story-ui.js (optional journal card), src/seal-cinematics.js (scoped coda hooks), new src/ending-coda.js. No ui.js/death-review.js changes; no root writes.
SHA256:
- e83d80b3636c14497e3012ef9fa1a6fe5b085595a44949760d79050c0e0d3046 index.html
- c7da86204bf51fcf7ea6288b649cc62f0f684bacd07866b0dc4679b1bc1c099f src/story-ui.js
- 734b146c157473e838361aabc5f1056c7eae36ffcb196eb149d21388a5a0b932 src/seal-cinematics.js
- e1706cda206bbf50a999951795c057bbcfbc6eadc2a9f963b2f7e6e9234b8004 src/ending-coda.js

Actual final choice remains unchanged: Покой / release (allow the old vow to end; broken Seal, grave memorial), Обет / keep (voluntarily continue guarding; log sustains Ivena's actual native hearth), Венец / take (accept the intact Seal's responsibility; ground medallion secured to belt). No new NPC, currency, ability, run, XP, reward, unlock, badge or alternate ending. Compact optional coda in old narrative infrastructure, from journal on menu/over only. Native actors retain authored neutral pose; no assertion of animated hand or physical grasp. Deliberate user-controlled source/target prop transfer with one exit. Only valid completed selected ending saves one field story.endingCoda; completed revisit shows settled prop and never repeats reward.

## Evidence
- tests/ending-coda-native.cjs: 6/6 real final choice control (chapter clear profile reconstructed for controlled fixture), native 390×844 / 844×390 NAPI canvas, actual public source/target handler projected coordinate receipt, wrong point rejected, DOM exact handler/action and one exit, source→target labels and completed disabled state verified, sole saved field, revisit.
- tests/ending-coda-lifecycle.cjs: all 6 cases: legacy exact, opening/selection/transfer abort unwritten, failed storage rollback, retry durable, stale winner preserved, actual import via SaveTransfer preview/confirm and reload, mismatched and invalid ending ignored, ordinary and expedition starts on all 8 maps exact state/RNG/render commands, Equal start same, prior Edric/Leya unchanged.
- tests/story-decision-journal.cjs (original exact): 6/6 real prior choice paths, canonical dialogue and journal, failure/legacy exact.
- tests/ending-coda-roster.cjs: 20 native hero attachments (10 roster × 2 orientations, opaque sprite anchors), 2 additional Arachnid controls covering all 4 stages with original neutral story form preserved. No new combat pose.
- Local Chromium executable unavailable, so no actual browser/native iPhone claim. Native NAPI frames and VM DOM/control receipt not real-device UX. Captures/JSON at qa/ and original full frames in /tmp/grimborn-ending-coda-dom.
- Native original ending rendered unchanged at two fixed timestamps, paired exact PNG hash; results included in perf raw.

## Gate
Predeclared 3×48 warm paired whole cinematic update frames, each of 3 actual settled codas versus analogous existing native camp / final throne, both 390×844 and 844×390 high/low; pooled median<=1.10/p95<=1.20, each block median<=1.15/p95<=1.35. Fixed timestamp; particles disabled for both. Order alternates, 12 warm pairs per block. No retry or lowering. This gate measured native software renderer, not phone FPS. The candidate is **WITHHELD** on tail regression even if pooled medians pass. Do not claim this is a shipped feature.

Final run: process killed with exit 137 in the final (844×390 take low) case. Exactly 11 fully recorded paired rows, all 12 original-ending fixed-timestamp pixel parity records (all exact). Eight of eleven complete cases passed; three failed on particular block p95. All eleven pooled medians and p95 ratios were within bounds. Missing 12th case is not a pass and was not retried. Raw arrays: qa/performance-results-partial.json; stdout: qa/performance.log.

| Orientation | Branch | Setting | Failed block | Baseline p95 ms | Candidate p95 ms | Ratio |
|---|---|---|---:|---:|---:|---:|
|390×844|take|low|3|6.551|10.649|1.625|
|844×390|release|high|3|3.481|7.070|2.031|
|844×390|take|high|2|4.327|6.317|1.460|

Read-only render-source attribution: coda take still calls the same original native chapterProp, drawHero and both NPC actors, stage raster policy, authored backdrop/floor; replaces old glowing Seal with cached raster pendant and two short strap strokes on completed frame. Release calls the existing camp painter at zero flame (removes two radial flame gradients, five flame-tongue linear gradients, one core linear gradient, six ember ellipses and associated flame fill paths for particles=false), adds one grave sprite draw, two cached fragment raster draws, two ground shadow ellipses; no new light/particle loop. Keep uses the same native camp painter at settled full flame, with one cached log draw and small shadow extra. Camera focus changes intentionally in coda only, altering the visible projected area; cannot identify source of the intermittent tails from these static counts. No causal assertion or real-device lag claim. The process kill is recorded but not attributed to the gameplay code (test loads multiple isolated VM/native-render instances). No optimization/rescue edit, rebase or publication after the failed gate.

Repository QA archive: tests/ending-coda-withheld-157/ retains exact source-only patch, native/control test scripts and captured raw results. It is not applied in the runtime. Isolated native visual boards are retained in the review work area; no browser/device performance claim.
