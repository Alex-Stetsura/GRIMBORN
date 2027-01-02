# HUD keyboard action ownership — TEST.168 candidate

Baseline TEST.167: `8a281b618b7d543c0f85c0330a0e773d63d5f3a2` (tree `6aaa595066ce76688c6b1f93fe27bd0362da6580`). The live checkout is untouched. Only `src/input.js` changes.

## Reproduced defect

During play the global keyboard handler consumes every `Space` event after input/edit guards. Even if the visible, actual focus target is Ultimate, Pause, local quest or Nightmare portal, it calls `preventDefault()` and invokes `dash()`. That prevents the focused semantic button's standard keyboard click, spends dash cooldown, and for Malkar can prematurely recall the actual existing echo instead of using an ultimate or pausing. The existing dash keyboard and physical-touch guard is intentional and retained.

## Candidate

For Space from any of the four actual visible non-dash HUD buttons (`ultimate`, `pause`, `sideQuestInteract`, `portalEnter`) in play state, return before setting game keys or running the global dash shortcut. Native button activation is allowed; the existing actual click handler performs the selected action. Existing visibility checks and click/state gating remain unchanged. No new UI, timer, touch route, asset, mechanic, damage, charge, cooldown, storage or game data writes. Free-play Space, Space on focused Dash, Enter, keyboard movement, intro skip, closing menus, pointer actions and all existing dash duplicate guards remain unchanged.

## Paired actual-source tests

`node --expose-gc tests/hud-keyboard-native.cjs /path/to/TEST.167`

84 actual loaded-source rows (42 pairs), portrait 390×844 and landscape 844×390. Real input handlers and real button actions, modeled DOM keyboard default action: invoke registered `.onclick` or the two buttons' exact inline HTML handlers only if the delivered key event did not prevent its default. This is not a real browser or physical keyboard/iPhone test. Portal fixture enters Nightmare at 1500s via the existing real portal-spawn path; quest fixture stands at the native ordinary quest. Malkar fixture uses real dash and elapsed movement to create/retain an existing echo. Test profile already includes the elapsed-time achievement, and ultimate readiness is an explicit test fixture, not an earned-unlock assertion.

- 12 affected pairs: in both orientations Barbarian Space on each of the four non-dash buttons incorrectly consumes one dash and executes no native button, candidate accepts real intended ultimate/pause/portal entry/quest offer with zero dash. In both orientations Malkar Space on Ultimate/Pause incorrectly recalls his echo (no native action); candidate preserves echo and accepts actual intended ultimate/pause.
- 30 unaffected pairs exact on observed native game/state receipts: Enter on all same focused actions, free-play and focused Dash Space including Malkar return, existing pointer/semantic click pathways. Player health, maximum health, LV, XP, damage, range, run gold and stored test profile/settings unchanged in all rows.
- The existing `tests/dash-accessible-native.cjs` paired regression passed both viewports (actual pointer Malkar dash/recall, cooldown labels, explicit keyboard accessibility, duplicate suppression, ordinary Huntress, saved settings). Existing `tests/dash-accessible-activation.cjs` passed too.

Raw 84 rows are preserved in `hud-keyboard-results.json`. This independently scoped result does not claim subjective or physical phone/device validation. A supplementary local Playwright launch was attempted, but `/usr/bin/chromium` is a wrapper without its `/usr/lib/chromium/chromium` executable in this shell environment; no Chromium event result was obtained. No retry or browser/performance claim. Actual physical iPhone/assistive input still needs validation. Root release smoke and live entry remain separate.
