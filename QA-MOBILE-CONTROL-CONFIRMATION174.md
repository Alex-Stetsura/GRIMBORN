# TEST.174 candidate — confirm the saved mobile layout before applying it

Baseline: exact TEST.173 local commit `55784ea03a16cc808160421dc675650ff0a98ba2` (tree `eee9cb58776fbfcf27d3771d9ea2a89c04799e81`). This is one isolated control-editor fix, not a graphics/control geometry redesign or native phone test.

## Reproduced defect

The .167 editor already kept the original layout and editable draft for `setItem` exceptions. It did not confirm the stored bytes after a write returned. The native index/settings UI was loaded with a deterministic storage adapter (the same dropped-write fault used by general settings QA). The actual editor was opened from both the main and paused-run settings, then hand, fixed/floating mode and dash size were changed using its real handlers. In the baseline, a silently dropped write returned success, dismissed the editor, and moved the live controls while the prior storage record remained unchanged. A superseded-record adapter likewise showed a different persisted layout while the editor reported success. These are native fault-model reproductions, not evidence that these exact storage faults occurred on a physical iPhone, nor an atomic cross-tab test.

The first paired run with unchanged TEST.173 failed at the expected candidate assertion (`true !== false`): unconfirmed Save incorrectly returned success. The .167 thrown-write path remained correct and required no change.

## Narrow correction

`src/mobile-controls.js` compares the exact serialized control layout with `localStorage.getItem(KEY)` after `setItem` returns, before assigning `config`, reapplying controls or closing the editor. If the record differs or cannot be read, it retains the draft and the previously applied live layout, shows an explicit unconfirmed-save alert, and allows explicit retry or cancellation. A confirmation read can fail after a write really took effect: the alert therefore warns that reloading may restore a different stored layout. It does not roll back, overwrite or silently repair ambiguous storage records. Cancellation does not issue another write; the only additional read on the normal successful path is the exact readback. The existing thrown-write error wording/behavior remains unchanged. This is readback confirmation, not a claim that same-origin tabs have atomic compare-and-swap storage.

No profile/economy/reward, gameplay timing, layout solver, touch gesture, viewport, graphical, audio or RNG changes.

## Native paired verification

Run from the candidate's root:

```
node --expose-gc tests/mobile-control-confirmation174.cjs <exact TEST.173 root>
```

Without a baseline argument the same test exercises candidate-only paths. `tests/mobile-control-confirmation-results-174.json` is the recorded exact paired run, 56 rows / 28 pairs across 390×844 and 844×390, both actual menu and pause-settings entrypoints. Cases: dropped write, superseded record, unavailable post-write readback (write did persist), QuotaExceededError, SecurityError, healthy Save, and dropped-write Cancel followed by native play. All 12 unconfirmed Save cases and four subsequent Cancel cases are fixed; the baseline closed falsely in these 16 rows. Both genuine thrown-error cases per layout/entry remain unchanged. After explicit successful retry, final serialized layout, applied primary-control CSS, full player/run/session/settings and persistent profile bytes match predecessor. Fresh loaded runtimes reconstruct the exact successfully saved layout. The test compares complete records internally and emits SHA-256 digests in the public evidence. All four final pairs invoke actual joystick pointerdown/move/up, native update, and render commands, with equal movement state, command hash, and next RNG sample. Controlled DOM/canvas commands are not actual Safari rendered pixels or physical touch execution.

Existing regression suites:

- `tests/mobile-controls-storage-failure.cjs --root <exact TEST.173 root> --source <candidate mobile-controls.js>` — all 16 candidate thrown-error/retry/Cancel rows passed.
- `tests/mobile-editor-pointer-owner.cjs <root>` — PASS exact historical single drag snapshot, owner retention, rotation/blur/visibility/pagehide, draft and Cancel; both baseline and candidate produced identical result. Its former storage fixture always returned `null` irrespective of previous successful writes. The fixture now reads the last exact written value while preserving every previous assertion and write count. This is a more faithful successful-storage simulation, no test relaxation.
- `tests/mobile-controls.cjs` — PASS all four measured viewport/safe-area fixtures, touch ownership/gestures, fixed joystick and stored layout restore.

Physical iPhone/Safari, actual visual capture, and native iOS packaging remain unverified. No publication or root modification is included here.
