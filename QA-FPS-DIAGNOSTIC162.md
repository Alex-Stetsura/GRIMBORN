# GRIMBORN TEST.162 · optional in-run FPS diagnostic candidate

Exact stable MAIN base `f5112e976a4cf9f295fca2159201050eacc78436`, clean. Isolated candidate only: `settings.js`, no root edit/deployment, no new setting, save fields, telemetry, personal data or gameplay modifications.

## Change and scope

Existing FPS switch remains OFF by default. Existing number/reset text stays intact. Only when enabled, the existing once-per-second sample (after `sampleArtDensity(currentFPS)`) shows a second compact monospace line, e.g.:

```
30 FPS
РЕНДЕР 320×568 / ЭКРАН 320×568 · ВЫС/АВТО
```

Actual main canvas backing width×height first; visible `visualViewport.width/height` rounded to nearest CSS pixel second (falls back to innerWidth/innerHeight); effective quality and rendering mode. High Sharp explicit; Medium/Low label Auto even if a High Sharp preference is stored, since it is inactive in those presets. First line stays the original sampled FPS, not an estimated device speed. No DPR or additional timer. Disabled path only assigns the same first-line text as baseline and does not query geometry.

Existing counter remains noninteractive (`pointer-events:none`) and moves beneath buttons (`z-index:2` vs primary controls/joystick z3). Enabled samples measure their actual visible boxes, viewport and safe insets once; choose the nearest collision-free box to the former lower-right position, also avoiding HUD and two in-world prompts. No control positions or layout settings change. If the full box cannot fit, retain first-line-only safe placement; if even that has no fit, use the original number location below controls. Floating joystick or a browser bar can move between samples; the readout cannot cover/intercept a control because it is beneath it, and its location updates on the next sample. Pause/resume, visibility/BFCache and gap reset still set exactly “— FPS”; no stale detail. No extra per-frame reads/writes; existing countFPS display check, sample accounting, density adjustment and resets unchanged.

## Evidence (modeled native logic/CSS geometry)

- Existing `tests/fps-lifecycle-gap.cjs` PASS: two visibility gaps, two no-event gaps, pause/resume, pagehide/pageshow, real 30fps adaptation Medium and restoration60fps, repeated3s samples, High/Sharp exact.
- 10 exact stable-vs-candidate preset/orientation cases: low, medium, stored inactive sharp medium, high auto, high sharp ×320×568 and844×390 at DPR3. 50 disabled and 50 enabled sample observations; all FPS first text / sample counters / state / backing / adaptive density equal baseline. Disabled zero additional viewport/placement reads. 10 clipped visualViewport text checks; pause/resume exact reset. No extra persistence.
- Actual MobileControls source through controlled CSS geometry: all 8 default orientation/hand/fixed/floating configurations displayed full detail collision-free (conservative native 11px monospace widths, at least7px/character +10 padding, two lines ceil13.2px each). All 8 actual held-stick input cases displayed full detail without moving controls or interrupting pointer owner; independent dash/ult handlers still work.
- 8 clipped and 8 orientation changes safe, unchanged control style/persisted layout during diagnostic placement. 128 max-size adversarial custom configurations (320×568,844×390,300×220,181×181; both control modes, clustered or varied positions, both prompts visible): 40 collision-free full details, 88 first-line fallback. No control or prompt position/storage changed; no intersection whenever detail shown. Exact CSS source checked for pointer-events and z order.
- Actual local Chromium launch attempted, but installed /usr/bin/chromium is only a wrapper and its binary /usr/lib/chromium/chromium is absent; no Playwright cached executable. No candidate deployment to circumvent this. Thus actual Chromium CSS rendering, WebKit and physical iPhone have **not** been validated. Root may publish only after its general release gate, then verify the public Chrome overlay; physical iPhone screenshot during actual lag remains necessary.

## Artifacts

- `fps-detail.patch` SHA256 `7270c4cac489b2dcf3d6fab6126d52118b483b38f7716ffbbe2125f7e3a070fe` (portable a/settings.js→b/settings.js; git apply --check passes on exact base).
- `candidate/settings.js` SHA256 `4b2ad63902388c4810322c53d9b51cedaa74acaf514553b25495951453ec52b0`.
- `native.cjs` SHA256 `489a8efb56bb794e4f0f501bcfb146b1423c31fce478d3808efcc8fa30784967`.
- `geometry.cjs` SHA256 `0bcd2abec6997244b9d32972eeb089b3c3fbc6b99090dc1fc5bf61ccd283eaaa`.
- `fps-lifecycle.log`, `native.log`, `geometry.log`, `chrome.log` (explicit launch failure, not browser proof). `chrome.cjs` retained as attempted local runner, not passed.

Candidate is suitable for the root's independent gate, not a graphics optimization or proof that pixelation is resolved.
