# TEST.169 candidate — keyboard Space ownership across closed input intervals

Baseline: TEST.168, local source b7338ca3f199e50cbbd86968821d4bf2844cbb8c. This is a desktop/external-keyboard input fix, not a physical iPhone test or a touch/gesture change.

## Reproduced defect

In actual registered solo input code, the first keyboard Space press skips the visible funeral introduction. That transition resets ordinary input. The OS may still generate `keydown` events with `repeat: true` for the same held key. Because the state is now `play`, the next old press unexpectedly starts a real Barbarian dash; it spends cooldown/burst/invulnerability without a fresh press. The same issue exists if a held key begins while the pause/upgrade panel is open and the user resumes with a different input, or if focus/navigation releases the original live input before the key is released. For blur and pagehide, the proof models cooldown ready on return so the old repeat can actually spend a dash.

Candidate keeps a boolean owner only for an accepted initial Space press in live play. Existing `release()` or keyup clears it. In play, a repeated Space without a live owner is consumed without calling dash; a new press starts normally. Uninterrupted live hold repeat behavior, previous focused-HUD native Space handling, Malkar's existing hold rule, and pointer/assistive entry points remain untouched.

Only runtime file changed: `src/input.js`. No timing, stats, progression, visual asset, touch routing, or persistent profile schema change.

## Evidence

 `node --expose-gc tests/keyboard-space-transition.cjs <exact TEST.168 checkout>` loads the real index scripts/native game input handlers in existing deterministic VM, and models repeat/keyup/blur/pagehide browser events. Test fixtures never mutate user progress. The test deliberately sets cooldown ready in the blur/navigation scenario and before a fresh press in the defective baseline to isolate input ownership from a prior dash. Actual menu/rank/intro transitions and dash event receipts are exercised; the first real introduction skip emits one run start. 

- Two viewports: 390×844, 844×390.
- 88 rows / 44 paired checkpoints: five transition cases × both viewports × transition, stale repeat, fresh press, plus control checkpoints.
- 10 stale auto-repeats spent actual dash in baseline, 0 in candidate; in each case the fresh later press still spent one dash.
- 24 controls/transition checkpoints are exact across variants (10 transition pre-repeat rows and 14 unaffected action checkpoints); affected pairs differ in expected dash count/cooldown/burst/invulnerability only. Player HP, position, level, XP, damage, range, gold, kills and save digest exact at checkpoints. Persisted test profile and settings remain byte-identical.
- Existing uninterrupted Space hold dash count remains 2; Malkar keeps anchor on repeat and recalls on a fresh press; pointer dash and fresh Space after actual intro click unchanged.
- Existing `hud-keyboard-native.cjs` against exact TEST.167: 84-row result byte-identical to TEST.168 stored proof.
- `dash-accessible-native.cjs` against TEST.168 both viewports PASS, including actual modeled 2-touch dash/recall, Enter/Space/synthetic click guard and labels.
- `mobile-page-lifecycle-native.cjs` against candidate PASS six cases.
- `intro-background-lifecycle.cjs` candidate vs exact TEST.165 PASS 16 rows / 332 uninterrupted frames, same prior evidence boundaries.

Permanent test: `tests/keyboard-space-transition.cjs`; paired result: `tests/keyboard-space-transition-results-169.json`.

No real hardware keyboard, browser OS repeat, Safari, VoiceOver or iPhone device claim. No new deployment from this candidate.
