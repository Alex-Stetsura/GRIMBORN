# TEST.145 Village Warrior — nearest target versus boss focus

Exact `.145` runtime `gb-release-balance145` rehashed unchanged (manifest `a56e137ed0ff18f095609839974495fa4109852321bdeaabe28f4623df5b0f94`). Two new complete sequential native routes compared with exact prior `.145` control routes. Same hero, seed12764594, Warrior, proven Forest→Cave reconstructed earned context, total1560 actual purchases, reserves85/56, FallenSeal equipped, goal/upgrade/steering/cover policy unchanged. No exact user save, no new stats, no forced upgrades. Candidate uses real Arsenal UI nearest mode: at first visible recurring boss verifies `toggle(true)` then `toggle(false)` in pause, no active frames between toggles; validates button label and maintains nearest. Guardian similarly (if reached). Prior control selects boss focus at same first boss. Both primary-only modes; no secondary targeting changes. Native VM test, 390×844, dt.04, not physical iPhone or human run.

| Hero | Primary mode | Result | Bosses | Low HP | Net payout | Fatal target |
|---|---|---|---|---:|---:|---|
| Barbarian | boss | death 27:54.80 | 8/9 | 137.68s | 436 | ordinary Blood Zombie contact |
| Barbarian | nearest | death 28:08.36 | 8/9 | 32s | 438 | recurring Executioner contact |
| Huntress | boss | death 21:57.36 | 6/7 | 97.36s | 317 | ordinary Blood Zombie contact |
| Huntress | nearest | death 30:17.04 | 4/10 | 1.44s | 355 | recurring Executioner contact |

Huntress nearest lived 499.68s longer but killed only four recurring bosses, so five remained alive as Guardian arrived. At minute30 HP was full167.11 but enemy count131, then death17.04s later from recurring Executioner contact. Barb +13.56s, same recurring boss defeat count, fewer low-HP seconds, different fatal source. Both still failed. Original Death Review recorded boss focus active at fatal ordinary contact; nearest candidates correctly displayed generic contact advice rather than falsely reporting boss priority. The identical UI switch timestamps were 181s Barb/182s Huntress; nearest Huntress verified Guardian UI at1801s. Original and candidate trace divergence after target selection means later actual draws/encounters differ. No universal causality claim; these results reveal a meaningful tradeoff between crowd survival and accumulated boss pressure, not evidence to globally weaken enemies or remove an existing option.

## Next test, not yet run
An existing-option adaptive mode using actual Arsenal UI: nearest when visible ordinary crowd limits escape, boss focus only during a clear safe window in legally reachable range; avoid frame-by-frame switching and preserve old rules. Same seed and exact earned fixture, compare both fixed baselines. This is a strategy comparison, not automation shipped to the game, and no further heavy tests initiated.

## Reproduction
`gb-release-balance/tests/village-nearest145.sh gb-release-balance145 gb-release-balance/results-145` sequential runner. Two full new raw JSON `results-145/village-nearest-h{0,2}.json`; original control `results-145/village-earned-h{0,2}-d1.json`; CSV `results-145/village-nearest145.csv`. Checked identical initial state, prior artifact proof, actual purchases, seed, relic, class, weapon goal, settings and controller, every selected card present in actual offers, and actual UI choice logs. Runtime hashes verified after execution.
