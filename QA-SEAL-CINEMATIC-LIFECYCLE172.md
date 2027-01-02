# TEST.172 candidate: final Guardian cinematic survives a background interruption

## Reproduced defect (TEST.171)
The real timed victory overlay uses an 8.6-second absolute RAF timestamp. A player can leave a tab or temporarily switch apps during the first clear's seal animation. The reward and story are already settled, but the overlay computes elapsed time from the old presentation start on its next frame. In the loaded .171 runtime, a 10-second interruption closed the overlay without showing the remaining seal/route animation. This happened whether RAF stopped completely or a browser supplied delayed callbacks while pagehide/visibility was active. It is not a conjectured change to combat difficulty.

## Scoped correction
Only `src/seal-cinematics.js` is changed. The active timed presentation now records the first suspension timestamp (visibility hidden or pagehide). Hidden callbacks do not render or advance that overlay. A visible restore shifts only its local presentation origin by the interrupted duration, so its original stage thresholds and remaining duration are maintained. Restore while still hidden is ignored, duplicate signals do not start a second suspension, and a scene hidden before its first frame still starts at zero when displayed. The existing skip action remains. No actor, raster, CSS, gameplay clock, rewards, profile schema, story choices, camera code or draw logic changes. Interactive dialogue progression is unchanged.

## Paired source replay
`node --expose-gc tests/seal-cinematic-lifecycle.cjs [path-to-exact-TEST.171]`

The regression harness loads the actual HTML/script graph, creates a controlled native Guardian settlement via the existing `fixtureFinalHit`, and runs the real RAF callback; DOM/canvas/storage and lifecycle ordering are deterministic fixtures. This is not a full earned natural run, browser screenshot, actual browser BFCache, physical iPhone/Safari, or FPS result.

- Two orientations, 390x844 and 844x390.
- Four interruption orders per orientation: visibility-only with no callbacks, pagehide-only with delayed callbacks, visibility then pagehide with callbacks, pagehide then visibility with no callbacks. Across Forest/Cave/Swamp/Abyss, baseline closed the remaining timed overlay in all eight cases. Candidate restores identical stage, captions, route and progress: stage 1 at 23.2558%, or stage 2 at 43.0233%, then only visible time advances it and it naturally closes.
- Exactly the same actual Guardian completion, saved profile bytes, settings bytes, game state, player HP/time/gold/kills, and one existing suspension save per paired case. No duplicate reward/clear or resumption of combat.
- Two candidate-only cases (one per orientation) hide before the first frame, deliver persisted pageshow while hidden, then restore and suspend the same overlay again with duplicate notifications. Both return to the exact visible progress and stage; two intervals still write only two existing saves. A deliberate skip leaves the reward unchanged.
- Twelve before/after control summaries: nine uninterrupted visible timestamps per orientation through 8.6 seconds yielded identical stage, captions, route, progress and deterministic actual draw-call hashes. Explicit skip, a fresh non-persisted pageshow and normal dialogue camera/text/settlement were exact.
- Existing copied runtime tests `seal-cinematics.cjs` (8 Guardians/hand, rewards and repeat clear), `story-cinematography.cjs` (20 scenes at 3 viewports), `intro-background-lifecycle.cjs` (8 cases), and `mobile-page-lifecycle-native.cjs` (6 cases) all PASS on candidate.

No real phone claim. No new visual asset or performance optimization is claimed.
