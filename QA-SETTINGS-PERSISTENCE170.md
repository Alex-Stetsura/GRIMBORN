# TEST.170 candidate — general graphics/audio settings persistence feedback

Exact source reference TEST.169 local commit `aa049aca5b14c17b1a660e5dbd7f68e9d558f730`, tree `93e302870a9e0a37c95426fc5c5388a61ab87bff`.

## Reproduced defect

`saveGameSettings()` swallowed storage exceptions without any indication, independent of the existing mobile-control editor and its separate storage key. Changing graphics quality, resolution, music/SFX, volume or FPS continued to apply the choice to the current session, but after a write failure the user could reasonably assume the selected setting was persistent. Reload still read the old bytes. The level/run and paid progression were not the source of the defect. This is relevant to the user's repeated sharpness/quality complaints: a write failure could explain a setting reverting (not proof that this caused their reported pixelation).

The narrow candidate changes only general `settings.js` plus a one-line paused settings HTML hunk in `src/ui.js`. It keeps live settings applied and reports **unconfirmed** storage status, including a defensive exact readback mismatch. Both main and pause settings show a small persistent text warning/retry button (`role=alert`) on failure; one existing toast per consecutive failure interval makes the warning apparent even when scrolled down or on the opening screen. The exact existing storage object is retried, with no reset or defaults. A later successful setting change or explicit retry clears the notice. The volume slider path works even without re-render; warning is modeled from actual markup/attached node state. Successful normal operation has only one hidden warning block in the settings panels. Ordinary gameplay, rendering, RNG, saved progress, control layout, inputs and economy are not changed. No new geometry, asset, timer, overlay, save schema or currency.

## Paired actual native fixture

```
node --expose-gc tests/settings-persistence-native.cjs <exact TEST.169 checkout>
node --expose-gc tests/settings-persistence-native.cjs
```

Loads actual index/source modules via the existing deterministic VM with separate settings/progress/controls localStorage keys. Uses actual main settings, quality/volume buttons, ordinary hero run, pause settings, explicit button inline retry action, actual resume and fixed joystick pointer input; fault injection limited to the general settings key. Two orientations 390×844, 844×390. QuotaExceededError and SecurityError represent browser storage failures; `drop` is a defensive silent-write/readback-mismatch fault model, not an observed browser behavior.

- 72 rows / 36 pairs: 24 failure-state pairs lacked a warning in the original, display the warning in the candidate; 12 healthy/recovered controls remain hidden. Paired values, settings bytes, write counts, state, scroll position and all rendered panel HTML (after stripping exactly the warning block) match the reference. Repeated failure preserves old settings bytes, current applied choices and visible warning; retry saves the **latest** full settings object and clears warning if storage recovers. Explicit retry only writes the settings key. Actual separately loaded native runtime reads recovered settings exactly including unknown custom preference; no owner data used.
- Slider-only failure without a panel re-render immediately shows the attached warning; successful subsequent setting change retries current session settings and clears warning. Navigation back to either settings screen re-displays outstanding status. Menu scroll offsets and pause-tab behavior unchanged.
- Actual ordinary run pauses, changes graphics/SFX with storage denied, retries from the same paused session, then resumes. Player state/time, native joystick ownership/release, settings layout, applied graphics and saved profile/controls remained exact. Real native update after joystick input moves hero and pointerup clears its owner. Paired state and next RNG value checked. No user save accessed or changed.
- Candidate-only invocation: 36 rows PASS. `settings-scroll-native.cjs`, `settings-scroll-refresh.cjs`, `mobile-controls-storage-failure.cjs`, `app-install-guidance.cjs`, and `mobile-run-lifecycle-audit.cjs` all PASS against the actual candidate in isolated source.

All relevant runtime and UI differences are the intended notice/feedback and extra exact settings readback only; not a new game or balance feature. No real device, browser-rendered notice/alert announcement, actual Safari quota/security incident, or iPhone result claimed.

Source and exact compact proof:
- `settings.js` SHA-256 `be3db8508dc27f814164ec04ec362f68a0afe20eaad88ecc08738a7708047303`
- `src/ui.js` SHA-256 `e59bb2cbdf4603f69e1c206ed0a563ddf7504a1a55343c4231069d0d5b19bcd4` prior to any unrelated hunk merge.
- `tests/settings-persistence-native.cjs` SHA-256 `e3abc522a2ef0900ed9ab2c08a1dbd24e023abb7ad4334f0097c49d4e40a5512`
- `tests/settings-persistence-results-170.json` SHA-256 `86ffd675ce07da4a1cd4b6e45bf8dea2ec139c28851cd172793c1245fb2994e4`
