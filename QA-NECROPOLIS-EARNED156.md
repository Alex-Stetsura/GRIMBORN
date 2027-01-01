# GRIMBORN TEST.156 · earned Necropolis progression

- Exact unchanged engine: MAIN commit `29aea48f78e014fa8c8a44657bc9eb1e2df0ef29`, tree `7a3f1f4d66b0aed51361976c44a2a9fcf62c6652`. VM QA actual game logic and menus, not real iPhone validation.
- Archived Cathedral TEST.156 victory raw SHA256 `6835d3148732c21402265359602878338bad1e15764374e48e80bd4d58caf95c`: same Huntress Wanderer seed 12869323, earned 661 gold, 14 carried →675 wallet, Cathedral cleared and Necropolis (index6) unlocked, Silent Bell earned. Its historical Forest→Fortress and prior Cathedral death lineage is independently checked by the wrapper. This reconstructs the demonstrated progression rather than claiming the original full user's save.
- Predeclared purchase: Necropolis local damage×2 (110+130), health×2 (110+130), armor×1 (110) =590 through actual UI; reserve85; cumulative historical spend4610. Native persistent rank/wallet checks. Equipped existing earned Silent Bell via native relic menu, no future relic/gold, no stat/default/runtime edits. Same default build, seed, Wanderer, multi/evolution, Survival/Threat-priority controller; no extra late-map controller.
- Initial QA invocation stopped at the pre-flight stat assertion, before any simulated combat frame: earlier menu calls cleared the still-locked requested map to Forest (HP195/damage32.313344). Corrected only the harness to select the newly proven-unlocked land through actual campaign UI and assert map6 readiness, Abyss locked, start HP199.453125 and damage32.7961025. One full intended run was then executed and completed; no further repetitions.

## Actual result

**WIN 31:59.96**, all ten bosses (nine scheduled + final Guardian), 9,268 kills, level37, 169 dashes. End HP199.45/199.453125; lowest alive HP ratio89.5%, 0s below30%. Actual Silent Bell absorb events:18, all consecutive activations separated by at least 60s. The selected relic was active, not merely equipped; no controlled Cinder-vs-Bell causal comparison is claimed.

Actual settlement 765 gold, carried85→850. Campaign clear of index6 and real unlock index7 (Abyss/Трон Бездны); Grave Crown earned. Saved with no write failure; the last Guardian remains uncompleted and First Ember unearned. Before/after arrays in raw prove this. Legacy `mapFixtureUnlocked` field is only `mapId>0`; real unlock comes from verified prior lineage and native campaign selection, not the legacy fixture.

This single route demonstrates viable earned progression for this hero/difficulty/build, not broad balance or a reason to alter stats globally.

## Evidence

- `necropolis-earned156.json` SHA256 `ad50db57d45026e26541ad688aab5378d1d5a634e2b24a0f04b97c159665b0cf`.
- `necropolis-earned156.cjs` SHA256 `9828d33dc7645068b1a410c0c78cde154c24ed01b8b7b5aa55cf0dafc02cf2d1`.
- Exact game checkout remained clean.
