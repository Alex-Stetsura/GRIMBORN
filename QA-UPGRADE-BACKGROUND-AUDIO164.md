# TEST.164 prospective technical QA — level-up audio lifecycle

Baseline: exact clean `ecc8514d742cd96892b4dd4cdff52aa9aed9a6a8`. Root repository was not edited, deployed, or rebased by this worker. Changes are two isolated transport corrections; no score authoring, Foley content, gameplay balance, input geometry, graphics, save schema or button placement changes.

## Exact defects and scope

1. `src/ui.js:740` `upgrade()` enters `state="upgrade"` without pausing score, so the existing visible level-up panel correctly keeps music playing. `src/input.js:111–119` previously stopped soundtrack only via `pause()` when `state="play"`; `pagehide` / hidden `visibilitychange` with active upgrade only released input and saved. If the browser continues running WebAudio/timers while hidden, the score keeps issuing notes while the simulation and track elapsed time are frozen. The candidate invokes `soundtrack.pause()` only on the first suspension event for an active `upgrade`, retaining the same panel and original once-per-interval store guard. Restoring the page does not automatically resume music or gameplay; the actual accepted card calls `resume()` as before. Ordinary menus and other overlays are untouched.
2. `src/ui.js:752` actual accepted upgrade card calls `resume()`. Visible upgrade did not pause music, but original `soundtrack.resume()` unconditionally entered `unmuteMusic()->schedule()`, clearing a live timer and issuing `hit()` immediately. This inserts out-of-cadence notes into already healthy uninterrupted music. Candidate preserves the current beat timer only when playing, context healthy, saved music enabled, and an active timer actually exists; true pause/interruption/mute recovery follows the existing branches. `resetScene`, saved master volume, effects restore/mute, track ordering, note/envelope/PCM data unchanged.

Neither issue is established as the cause of the reported complete mid-run audio loss. This test is a model of WebAudio/DOM event delivery and actual engine source logic, not subjective audio listening, actual Safari/iPhone, native raster performance, or device-specific background behavior. Background scheduling permission varies by browser.

## Frozen exact-source reproduction

`tests/upgrade-audio-lifecycle.cjs` uses real `upgrade`, `pause`, `resume` function bodies extracted from `src/ui.js`, real `src/input.js` event handlers, real `src/audio.js` and `events.js`; mocked DOM, WebAudio, storage and deterministic clock/interval dispatch. It tests the two fixes independently and together using exact baseline and candidate source pairs. Four saved mute combinations × input-only/audio-only/combined/original; actual choice executed once (second `selectSkill(0)` ignored). Both visibility/pagehide orders, pagehide-only, hidden interrupted context/existing trusted gesture, visible upgrade, real pause/resume, original menus, active gameplay background, saved mute reconciliation. Gameplay and score elapsed both exactly 4 across frozen hidden panel. Controlled SFX call probes transport, not a claim that combat fires in the actual upgrade screen.

- Source-frozen matrix: **130 rows PASS** (baseline expected negatives reproduced; isolated and combined expected results pass).
- Original hidden upgrade both music/SFX enabled: timer remains `[1]`, note starts **5→6**, controlled SFX sources **0→2** on hidden tick. Candidate: timer empty, notes **5→5**, SFX **0→0**. Both event orders preserve exactly one save, same `upgrade` state on restore, zero automatic resumes, one accepted choice; real card returns state to play and one valid timer when enabled.
- Original visible upgrade card: timer `[1]→[2]` and note starts **5→6** ahead of scheduled beat. Scoped audio correction: timer `[1]→[1]`, note starts **5→5**, same run time and one accepted card. Actual pause→resume still creates a fresh timer, restored context honors saved mutes and effects.
- Installed candidate-only regression (no baseline path needed): **33 rows PASS**. Optional baseline invocation adds before/after independent matrix; optional `GB_UPGRADE_AUDIO_PROOF` stores full evidence outside tracked repo.

## Existing focused regressions (all PASS)

- `music.cjs` (title autoplay, 15 phrases, exact 120s timeline, pause, crossfade, mute, interrupted gesture, story resume)
- `audio.cjs` (casts, effects, species, all Foley, bounded 24 voices, no gameplay RNG, independent mute)
- `portal-audio.cjs`, `landscape-altar-audio.cjs`
- `region-score.cjs` against exact .164 baseline (all 120 map-specific played phrases exact, menu/new-run/pause/mute/boss/interruption unchanged)
- `mobile-page-lifecycle-native.cjs` (six state cases, de-dup/restoration/stale profile safe)
- `mobile-run-lifecycle-audit.cjs` (three actual VM-loaded run paths, rotations/level-up/encounter/pause/portal; exact layouts)
- `fps-lifecycle-gap.cjs`, `mobile-editor-pointer-owner.cjs`, `save-cross-tab.cjs` (five profile conflict cases)

Native-labeled legacy tests here use existing deterministic game VM and synthetic DOM/storage; none are real physical device/native GPU claims.

## Final patch/provenance

- Exact candidate `input.js` SHA-256 `32ee4be0451a481da82edf13934242401c6cfb8edf205e4c49fc7df2be429813`.
- Exact candidate `audio.js` SHA-256 `c606f4e7faa0c09cd85e84f3fefbcdc3fa96db5fc4ee7df0a3f059076c2a4ca6`.
- `upgrade-audio-lifecycle.patch` SHA-256 `3ca053cf0f928ac250fac44ca5628a756ac65c9b6b10ab27aa98381b8b2fe55a`, `git apply --check` PASS on untouched exact .164. Includes both scoped source edits and new standalone regression; this QA report separate.
- Test SHA-256 `ff8a0b8eaf30fca5272143e6cd298a052fda2cfb306c34fc921dcf56b2dd79db`.
- Frozen 130-row proof SHA-256 `c50a5e9d804cabf5cfeb83b294a82934841ec00cb4b89c5cd6ca0d09a9cee2eb`, frozen aggregate result SHA-256 `544bf4877cae911ac04282da31f1a97e802006cfcecd090d11e1b0ee1704b0ba`.
- Candidate default 33-row result SHA-256 `9a5b242d53bdd561d45657fa1c7d928439ceb84dfc1383c7fe520074cec58725`.
- Legacy audio logs SHA-256 `f63699e85e138c215526459661acf8c870a106bba0bc9cf1f9c6311a4da2464c`; legacy input/save/FPS logs SHA-256 `e419af072146167abef23078884b2294a1cac6edfd7e4c470e5e6ea74f133a2b`.

Candidate only. Parent should independently re-check source application, release-wide regressions/build/entry-point and decide publication. Physical iPhone acceptance remains unresolved.
