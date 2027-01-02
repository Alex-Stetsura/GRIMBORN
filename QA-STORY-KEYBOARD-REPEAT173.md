# TEST.173 candidate: fresh input for narrative controls

## Reproduction on exact TEST.172

The existing story and Guardian cinematic capture listeners execute actions on every keyboard event, including OS auto-repeat. A real fresh Escape skips the run introduction, which opens the first chapter dialogue; a repeated Escape is then interpreted as a second intentional skip. Similarly, a held movement arrow across defeat or the final Guardian settlement advances/rewinds the narrative, and a repeated key instantly dismisses the timed final-seal film. When enough repeats arrive, the underlying story automatically completes and is persisted as read even though the player did not request that completion.

## Scoped change

`src/story-ui.js` and `src/seal-cinematics.js`: consume supported narrative shortcuts with the existing preventDefault/stopImmediatePropagation behavior, then act only on a fresh non-repeat event. An intentional new Escape / left / right still acts; fresh Guardian shortcuts dismiss the topmost film only. No change to pointer buttons, dialogue text, scene order, film timings, control ownership in play, save format, settlement, combat, RNG or audio. A repeat is consumed at the modal rather than falling through to gameplay.

## Paired actual entrypoint tests

`node --expose-gc tests/story-keyboard-repeat.cjs <exact TEST.172 directory>` loads actual solo index/native event handlers with deterministic DOM/canvas and storage stubs at 390×844 and 844×390. Four scenarios in each version/orientation, 16 rows / 8 paired cases:

* Actual `startStoryRun` then fresh Escape skips intro and opens `m0-arrival` line 0; six Escape repeat events previously completed and persisted the scene. Candidate retains line 0 and exact state/profile/storage until intentional fresh navigation.
* Genuine `takeDamage` gameplay API and native `update` produce first-death scene while ArrowRight held. Seven repeat events previously finished and persisted it. Candidate retains line 0, death result, and exact state/profile/storage.
* Controlled normal chapter retry and actual final Guardian/mandatory objective completion through the project's native fixture (not a full organic victory). Actual final seal and `m0-clear` line open. All five film skip shortcuts exercised with repeat, including focused skip button; old repeat dismisses and subsequently completes dialogue, candidate retains film/line and same settled reward. Fresh Enter dismisses only the film, repeat cannot advance the newly exposed line. Fresh right, left, Escape still act in sequence.
* Actual journal panel markup and native `StoryUI.next/prev/skip` bindings retained; explicit controls show exact parity.

For all six affected paired rows, after intentional completion by the candidate, complete player JSON, time, kills, gold, state, saved profile digest, storage digest and settings match old byte-for-byte; pre-stages match as well. Both control rows exact. No real browser event timing, Safari, physical iPhone, or organic 30-minute playtest claim.

Paired result SHA-256 `a558fe04e64cb520faaf52ebbe4bb2313fcb3e78756f1853428ea4b2918becff`.
