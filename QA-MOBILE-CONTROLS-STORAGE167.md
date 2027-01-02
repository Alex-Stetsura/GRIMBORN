# TEST.166 · mobile-control editor Save failure (isolated candidate)

Baseline commit `9bc2281834a6bf79023ac4ee54a6ed2da860abf1` / tree `0ba5d4853507a16ea29d78131532439787ea7adb`, untouched. Actual menu: Настройки → Управление · настроить кнопки → Сохранить; same entry in paused run. Browser storage can reject `setItem` (quota or security). Prior editor caught the exception, silently applied the in-memory draft, closed, and restored focus as if success. After reloading the same persisted profile/layout, old positions returned. This is a reproducible application-level failure, not a claim that the user's iPhone currently denies storage.

## Correction
Only `src/mobile-controls.js` changes. Keep the prior applied layout and stored layout untouched on synchronous localStorage rejection. Keep the actual editor and normalized draft open; release active editor drag by existing semantics and show visible accessible inline role-alert next to Save: «Не удалось сохранить управление. Повтори сохранение или отмени изменения.» Retry after storage recovers persists the same intended layout once, closes and restores focus. Cancel discards failed draft without writes. Normal save continues to normalize, persists identical format/values, applies the same positions and closes. No gameplay, profile save, stats, control geometry, assets, renderer or settings schema changes. The error element is hidden until an actual rejected write.

## Evidence
`tests/mobile-controls-storage-failure.cjs` uses real `index.html`, all source runtime scripts, opening dashboard/start/story skip/pause/settings controls and editor buttons with the existing deterministic native DOM/storage harness extended for editor controls. Two viewports (390x844, 844x390) × main/pause menu. Frozen before/after command:
`node tests/mobile-controls-storage-failure.cjs --root <exact-166-baseline> --source <candidate-mobile-controls.js> --compare`.

20 successful checks: four exact baseline failures (control state changes and editor closes, persisted layout unchanged, reload reverts); eight corrected fault rows (QuotaExceededError and SecurityError) retain draft/editor/live control positions/raw bytes/profile/run state and visible alert; four retries close after exactly one successful write, identical to ordinary baseline successful settings, focus restored, exact reload; four cancel/reopen rows preserve last committed layout with no extra writes and fresh hidden alert. Installed candidate-only `node tests/mobile-controls-storage-failure.cjs` passes 16 checks independent of baseline. No physical iPhone, rendered screenshot or actual browser storage denial claim.

Existing targeted regressions pass with actual TEST.166 index and this one scoped source override: `mobile-editor-pointer-owner`, `mobile-controls` (4 viewports and restore), `mobile-layout-stability` (24 layouts + 120 max-size), `mobile-cramped-viewport` (1920 layouts/400 repaired), `mobile-page-lifecycle-native` (6), `mobile-run-lifecycle-audit` (3 runs/3 orientations), `mobile-compact-prompts`, `settings-scroll-native`, `app-viewport-regression` (4 paired viewport, 2 lifecycle). No new art/performance test or publication.

- Source SHA256 `49859fd91eb83260f808fb803765ac7a3e52adb34e661f9102293d94dfababf6`
- Patch SHA256 `2941b9473f98f467a9b326e172e977be8e4e791efd949d46843e95e1248b8100`
- Test SHA256 `7ee98dc6d0a9fe5261d4b308533218049dcf575597dabef857f73ca6550bac52`
- Paired results SHA256 `23670fb4cded87f774e322dc7c42cb838a56ba76869fcb90ac03cda475986cf1`
- Candidate-only results SHA256 `adf6d0438574cc63c0706c93d3f09c11f387fdcaca72c401317d9b62cbbc520f`
