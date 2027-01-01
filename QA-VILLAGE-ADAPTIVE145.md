# TEST.145 Village Warrior — adaptive existing Arsenal mode

Exact `.145` runtime `gb-release-balance145` unchanged (manifest `a56e137ed0ff18f095609839974495fa4109852321bdeaabe28f4623df5b0f94`). Tested after `.147` package gate, but deliberately against identical `.145` source to compare both fixed mode baselines. Two serial new runs vs four saved exact controls (boss and nearest variants). Same seed12764594, Warrior, Forest→Cave reconstructed earned prior wins, 1560 actual purchases, reserves85/56, FallenSeal, class, weapon goal, existing card strategy, steering/cover controller. No exact user save, no forced upgrades, no changes to defaults, gameplay stats or player settings. Native deterministic VM 390×844, dt.04, not physical iPhone or human performance.

## Decision policy, existing legal UI only
Test controller checks every two simulated seconds, only current visible ordinary bodies within radius65, current HP and current visible legitimately reachable boss according to native range/line test. Switch to nearest when ≥3 nearby ordinary bodies or HP<45%; switch to boss/Guardian when ≤1 nearby, HP≥60%, and a legally reachable visible boss; otherwise preserve current choice. Every switch uses actual `pause`, Arsenal build tab and native target toggle, verifies mode and label; closing a disabled boss panel when no boss remains is valid UI. No automatic behavior shipped. Every log condition validated; actual cards selected from offers only. The automated test policy made 43 and 92 menu actions, not a practical manual instructions cadence and not evidence for automatic player settings.

| Hero | Existing mode | Result | Bosses | Low HP | Net payout | Fatal source / victory |
|---|---|---|---|---:|---:|---|
| Barbarian | boss | death 27:54.80 | 8/9 | 137.68s | 436 | Blood Zombie contact |
| Barbarian | nearest | death 28:08.36 | 8/9 | 32s | 438 | Executioner contact |
| Barbarian | adaptive | **win 31:22.16** | **11/11** | **0s** | 743 | Guardian + detached arm defeated |
| Huntress | boss | death 21:57.36 | 6/7 | 97.36s | 317 | Blood Zombie contact |
| Huntress | nearest | death 30:17.04 | 4/10 | 1.44s | 355 | Executioner contact |
| Huntress | adaptive | death 27:36.64 | 7/9 | 5.2s | 388 | Executioner Butcher's Sweep |

Adaptive Barbarian won with full221.02 HP, minimum alive42.3%, Swamp genuinely opened. All nine recurring bosses finished before final boss, then both Guardian and arm defeated. Huntress adaptive survived 339.28s longer than persistent boss priority, but 160.40s less than nearest; killed seven recurring bosses versus six and four in fixed modes, respectively. Death switched from ordinary contact under boss mode and recurring contact under nearest mode to a warned recurring boss special. Huntress still failed to unlock Swamp. Results demonstrate an attainable legal Warrior victory and a meaningful alternative strategy for this seed, not broad balance proof. Later card draws/encounter sequence differ, so no causal stat claim. No automatic settings, no gameplay patch, no generic nerf recommended. Existing advice about switching focus when crowds block routes remains appropriate; do not imply this is universally sufficient or expect dozens of menu actions in normal play.

## Reproduction
`gb-release-balance/tests/village-adaptive145.sh gb-release-balance145 gb-release-balance/results-145` serial runner. Full two candidate raw JSON `results-145/village-adaptive-h{0,2}.json`, reused historical controls `results-145/village-earned-h{0,2}-d1.json` and nearest candidates `results-145/village-nearest-h{0,2}.json`, combined CSV `results-145/village-adaptive145.csv`. Verified initial state, seed, prior progression proof, exact purchases and reserves, relic, goal, card selections, focus log conditions, actual unlock, unchanged runtime manifest. Initial runner assertion was refined to accept the legitimate disappearance of disabled boss focus panel after final recurring kill; no game code change, final pair fully completed.
