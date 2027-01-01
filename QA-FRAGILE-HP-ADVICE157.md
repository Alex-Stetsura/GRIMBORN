# TEST.157 isolated candidate — actual missed health choices in death review

Baseline 2f61a714ef563074f8232ffd7a50028995d123b6 / tree cb0cc7c3319d3621da80e57ea8b08bf95fdd2445. Isolated baseline/candidate dirs gb-hp-advice-157-base and gb-hp-advice-157-candidate. All 257 index-declared runtime/harness paths verified byte-for-byte against baseline commit. Candidate runtime diff strictly `src/death-review.js` and `src/ui.js`; CSS, assets, index and existing game statistics unchanged. Candidate has independent generated portable files. No root/publish action. Source-only patch `advice.patch`.

## Why this specific feedback
In earlier real fresh Wanderer routes on exact .156, Necromancer/gravebind chose no health cards from five actual offers, then died by Skeleton contact before finishing Forest Guardian (32:26.48). A single predeclared legal choice of +25 HP at level9 produced a diverging downstream build and a successful route; not proof that +25 HP caused success. Malkar/veilward died to actual Guardian contact at32:00.48 with105 maxHP; both HP offers were at levels2/5, before evolution, no pretend after-evolution health opportunity. Existing DeathReview only had the narrowly tested Huntress/Warrior advice, otherwise generic contact and recipe explanations. New advice records actual shown and committed offer choices, not inferred past availability.

## Implementation
- At ordinary eligible run start create bounded, run-local record with exact owner player object, original maxHP, count of actual missed HP-card opportunities (saturates once65+), two-bit offered names and whether health was selected. No RNG or saved data, no timers. At real UI commit only, after original skill application, observer checks exact owner, current upgrade state and current active handler identity + actual panel shown; original skill invocation and resume untouched. Aborted `main()` discards telemetry; run reset, win/exit clear it, invalid/paused/stale previous/current-run callbacks do not record. Import/reload cannot persist this closure; no serialization path added. No direct physical iPhone/import UI test.
- At actual fatal contact only, require normal Forest/Wanderer exact archetypes, evolved blades, unchanged original maxHP ≤110, at least one actual missed HP opportunity, no HP selected, no trial/expedition/echo/vow/portal/co-op. No invented cause or guarantee. Existing Malkar focus retarget and contact caution unchanged. Ordinary report schema unchanged for unrelated outcomes.
- One advisory sentence group inside existing buildHint card (if no weapon recipe, one existing-style health build card). Actual final Malkar output: `Макс. HP 105. Возможности выбрать здоровье: 2 («Живучесть» (+25 HP) или «Закалка» (+20 HP)), выбраны другие карты. В новом забеге, если выпадет, попробуй усилить здоровье. Вариант сборки, не причина гибели.`

## Actual paired full routes
Existing legal controller, same seed12764594, fresh zero permanent ranks, actual UI ClassBuild and blades selection, no unlock or forged cards. Malkar native recall controller enabled. 390×844 simulated layout, 25Hz and .28s reaction; no human/phone win-rate claim. Report observer wrapper only adds final engine/controller RNG, saved profile snapshot and actual death report/HTML to existing harness output. Initial setup attempts stopped before any gameplay on missing vendor/root settings files; completed exact dependency closure before running.

| Pair | Base and candidate identical result | Engine RNG | Controller RNG | Added observed advice |
|---|---|---:|---:|---|
| Necromancer/gravebind initial candidate | dead 1946.48s; 9323 kills, lv42, 9/10 |958808724|2077614002| maxHP110, missed5, names bitmask3 |
| Malkar/veilward initial candidate | dead 1920.48s; 9290 kills, lv41, 9/10 |1025411359|2340965148| maxHP105, missed2, names bitmask3 |
| Malkar/veilward final guarded candidate vs retained exact same baseline | dead 1920.48s; 9290 kills, lv41, 9/10 |1025411359|2340965148| maxHP105, missed2, names bitmask3 |

Every result field other than deathReview/deathHtml identical (all actual offers, choices, stats, boss outcome, save, seeds, damage, etc.). Removing only `fragileHealth` leaves whole pre-existing death report byte-structurally identical, including Malkar retarget tip. Final candidate source differs from initial paired iteration by observer-only stale identity/shown guard, abort clear, singular/plural-safe wording; one final Malkar replay revalidated exact behavior, no additional baseline or Necromancer replay. Final controlled gates cover both classes. Preserve all losses: these were parity tests, not attempts to get a win.

36/36 controlled native genuine randomly rolled UI choice/contact/death cases at both orientations, including actual missed/selected health, no HP offer committed, none committed, invalid callback, paused callback, stale same and previous run, no evolution, unrelated class/archetype, trial, expedition, portal, unknown fatal, exit, win. Exact save/game state, choices and existing report/HTML retained in negative cases; actual backRunSummary button invoked and settlement stays identical. 30/30 legacy Huntress behavior paired against current baseline exact old HTML/report/state (test-only copy adapted old-baseline assertion). No forced card sets; controlled evolved/radius/HP/death fixture only for specified gate, distinguish from full-route runs.

## Layout and portable
Chromium wrapper fails before launch: missing `/opt/codex/browsers/chromium/chromium`. No verified local binary; no browser substituted, no isolated candidate publication. Actual CSS screenshots and physical iPhone verification are **unavailable**. Static actual styles: `#panel` width bounded470/590, max-height min(92dvh,850px), overflow:auto, pan-y, scroll padding; existing menu safe-area top/bottom; `.death-review` in-flow grid and `.death-card` auto height, `.death-caption` 11px/1.45, no truncation/nowrap/absolute positioning in added line. Actual final markup includes unchanged in-flow backRunSummary button and native return was tested. Static NAPI canvas font measure (approximation, not CSS layout): modeled content width298px portrait390×844/506px landscape844×390 and 228/208 for 320×568/300×220; longest word71.27px. Actual/worst capped65+ text wraps 5/3/6/6 lines respectively under modeled widths. Existing CSS scroll/safe-area behavior unchanged; no notch/browser visual viewport claim. `layout-model.json`, `layout-fixture.png` explicitly **not screenshots of the game**.

Portable existing test PASS: 260 segments,93 parts,largest4193853B,shell55868B,decoded245140339B, inline SHA7b1feadc69e9eddafc4191b4d4138b162e68f93fb75a4b97c91808cf62f5cad4. Exact local styles/images, fflate, shell/standalone boot, missing-part fails closed and deterministic; title-only test 1 changed/92 unchanged. Root should regenerate own cache query/version/portable bundle on integration and verify live public build under existing release procedures.

Files and SHA256:
- `advice.patch` a053c49da16dee718e46827be85417cf2ac9371af1c70c48b5818793e9424ff7
- `base-1.json` 88abc407398a39cdc74d4a6ce4b7ed1dadb7607830124187038ac77823f18bb4
- `candidate-1.json` aa157d9e0191d6eb1c1efe52b92fc93725e6160597b4390d91ca9542fc5d450f
- `base-7.json` 2e7794228be95a43bb7f1e52ce0ce6425d4e50146a511d4e9fc2d681c712058a
- `candidate-7-pre-guard.json` 10396e3c9cd3df4abe475dde1aa96232ccf05c63fcf1c063d8ceb6f096bdbf3f
- `candidate-7.json` 32b88d2cd6c30baf7bc51895d3ab5140914df5414d5a0ec2afce936db655bcc6
- `controlled.json` b0eaadb9e76981896be8ba1f152242df5d32942ef154ce40378cf9acc09b4c6b
- `layout-model.json` 87b69dffeaf01a5f67f573bf06225766395b0516667528e5729869c71952257b
- `portable.json` 6c9047ca4ff910de88c9b8fb7c183467c37fde9c9e2df4d39c4f2761089b5a41

Final source SHA256:
- `src/death-review.js` 9ef0aea11f3cafc25575d5271e0724f00a35a6a827bae45b996c969aca95fd91
- `src/ui.js` 450459e9e1d22eae702c600f9869bdc867e2ee3d87f9c5cc8a1effc0e28b0da6

Portable invocation in isolated candidate directory:
```
node scripts/build-preview.cjs
node --expose-gc tests/portable-play.cjs > /tmp/gb-hp-advice-157/portable.json
```
Actual full pair/replay invocation: `bash /tmp/gb-hp-advice-157/run.sh base 1`, `candidate 1`, `base 7`, `candidate 7`; last `candidate 7` replays final guarded candidate vs retained base. Reproducible wrapper in `full-run.cjs`; all raw files in archive directory. Controlled invocation: `node controlled.cjs <exact base> <final candidate> controlled.json`; old Huntress parity `node --expose-gc huntress-parity.cjs <final candidate> <exact base>`; static layout check `node layout-model.cjs <final candidate>`.
