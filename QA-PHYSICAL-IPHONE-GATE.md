# GRIMBORN — physical iPhone release acceptance

This checklist is for an actual iPhone, not desktop Chrome at mobile dimensions. Use the current verified public deployment, an existing progress export if you want to test persistence, and one separate clean test profile if available. Do not delete the player's existing save, force unlocks or make a paid purchase. Record device/model, iOS version, Safari vs Home Screen, visible build identifier, orientation, selected graphics and frame cap.

| Test | What to do | Pass condition |
|---|---|---|
| Fresh launch | Open the published HTTPS build and choose a hero/map | Correct build title, loader enables Start, no blank art or repeated load loop |
| Clear visual baseline | Forest and Cave, High + Sharp, portrait and landscape, stationary and moving under crowds | Character edges/terrain not visibly blocky; stable motion; asset style matches actual first two maps |
| Adaptive graphics | Same route, same hero, compare Auto against Sharp at same graphics/cap | Record visible FPS and resolution; explicitly note any moment density drops, avoid attributing a screenshot difference to a different hero/route |
| Touch controls | Hold movement with one finger while triggering a ready dash/ultimate with the other; Malkar dash then recall | Both actions respond once; no displaced/overlapping controls, stuck movement, unwanted browser scroll or zoom |
| Rotation | Rotate during play, pause, level-up card choice and right after resuming | Buttons stay reachable and distinct; no accidental attack/dash, valid layout both directions |
| Lifecycle and sound | Leave and return during active play, intro and upgrade; mute/unmute; pause/resume | No consumed skill, movement or silent transport while hidden; original music/effects resume once when appropriate |
| Results and storage | Finish one run or die naturally; record earned gold, reload and inspect | Actual result and rewards agree; no duplicate reward or lost progress |
| Controls editor | Rearrange one control, save, reopen, cancel a second draft | Saved layout persists, unrelated progress unchanged; no silent failure |
| Progress transfer | Export a test profile, preserve the code, import on a separate test context only | Same legal owned heroes/map/relics; no overwrite of a newer profile; no test import into main save without consent |
| Home Screen | Safari Share → Add to Home Screen; open installed web icon | Launches separately, actual screen/touch correct; explicitly a web app, not native signed IPA |

## Record
- Build / device / iOS / mode:
- Screenshots or short clips (if an issue appears), stage/hero, graphics, orientation:
- Passed/failed/skipped separately; untested is never passed.
- Original main save untouched unless the player deliberately chooses a familiar ordinary run.

Subjective performance and visual quality remain physical-device gates. The held visual prototypes need separate controlled comparison before promotion; do not lower or rerun already failed cloud timing gates merely to get a pass. Native signed iOS packaging additionally requires real Apple toolchain, signing authorization and a device; this checklist cannot prove installation of an IPA.
