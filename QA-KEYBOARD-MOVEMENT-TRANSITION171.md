# TEST.171 candidate — stale movement keys after menus or input release

Baseline: TEST.170 local commit c040d80d455f1f1600f8e7c2391c7e40695f5099.

The actual registered solo keyboard handler used to set movement keys true while a pause or level-up panel was open, although that panel is not gameplay. It also accepted a repeated key event after a pause, level-up, intro skip, blur, pagehide/BFCache restoration or keyup had released ordinary input. This can move the hero in a resumed battle without a fresh gameplay press. In the native VM, actual Barbarian movement was 2.52 units in one 35 ms movement update in each baseline case.

Candidate accepts the eight movement codes during live play only, suppresses stale repeats with no current owner, and leaves ordinary uninterrupted holds, simultaneous movement directions, touch, menu scrolling, and the previous Space handling intact. No other input event, hero speed, geometry, animation, attack, sound, save or persistent setting is changed.

## Evidence

Run `node --expose-gc tests/keyboard-movement-transition.cjs <exact TEST.170 checkout>`. Actual index source and registered keyboard/touch handlers in the existing deterministic VM; actual native pause, level-up selection, intro skip, simulated pagehide/pageshow and movement integration. Tested portrait 390x844 and landscape 844x390.

- 88 rows, 44 before/after pairs. Eight stale scenarios per viewport: keys pressed during pause and upgrade, repeats after pause, upgrade, intro skip, blur, pagehide/BFCache and key release.
- 16 of 16 stale inputs moved the hero in the baseline; 0 of 16 did so after the fix. All fresh later presses still moved the hero.
- 12 ordinary/touch controls are exact including position. All affected snapshots agree except the expected movement positions, and preserve HP, max HP, level, XP, damage, range, dash, burst, invulnerability, time, kills, gold, touch vector, save digest and deterministic RNG probe. Stored profile and settings byte-identical.
- Existing held Space transition proof vs exact TEST.168 matched its archived output byte-for-byte; focused HUD keyboard test vs exact TEST.167 likewise matched archived output byte-for-byte; candidate-only mobile page lifecycle test passed.

This is actual engine source with modeled keyboard events and VM transitions, not a physical keyboard/browser hardware, Safari, or iPhone test. No visual or gameplay mechanics changes, no deployment by this candidate.

Changed runtime file: `src/input.js`; regression: `tests/keyboard-movement-transition.cjs`; report: `tests/keyboard-movement-transition-results-171.json`.

Integration regression update: `tests/mobile-page-lifecycle-native.cjs` now explicitly asserts that KeyD cannot acquire movement in upgrade, then uses a real nonmovement KeyQ press to establish held keyboard state before pagehide. It still tests clearing that state, preserving offer ownership, no auto-resume, deduplicated writes and stale-profile protection. All six cases pass with the actual candidate script. An initial run from a symlink resolved the baseline script; the rerun copied the script into candidate checkout and verified its actual root. The similarly copied held-Space and focused-HUD tests still match their archived proofs byte-for-byte; copied dash accessibility and mobile controls tests also pass. No other old regression asserted movement acquisition outside live play.
