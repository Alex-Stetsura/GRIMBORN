# TEST.145 — Village earned-progression comparison

Exact isolated `.145` runtime `gb-release-balance145`, manifest SHA256 `a56e137ed0ff18f095609839974495fa4109852321bdeaabe28f4623df5b0f94`. Four sequential native VM routes, 390×844, dt .04, same existing deterministic auto-target/cover/focus/warning policy; not actual iPhone or human play. Seed 12764594, two heroes, Wanderer and Warrior. No source/runtime/publication changes.

## Legal reconstructed progression, not user save
Prior exact Forest Warrior wins and Cave Wanderer wins proven in raw audit artifacts (hashes recorded in each run), all ten bosses defeated in each chapter. Reconstruct only those proven clears through real `CampaignProgress.recordClear(0)` and `recordClear(1)`. Initial cash from historical purchased class ranks + actually earned gold: Barbarian 660 + 522 + 463 = 1645; Huntress 660 + 522 + 434 = 1616. Both purchase prior class660, previous Cave mastery420, Village mastery480 through actual menus (damage/health/armor 2 ranks each); total 1560, reserve85/56. Previously earned AncientHeart and FallenSeal reconstructed; equip FallenSeal via real menu in both tiers (new Cave relic; not arbitrary unlock). All run cards actually offered; intended evolution tracking and existing Huntress post-Multi control policy identical within pair. Village initially locked, Swamp unlocks only after actual win. Net payout below excludes reserve, no gold added arbitrarily.

| Hero | Tier | Result | Bosses | Minimum alive HP | Low HP | Net payout | Swamps |
|---|---|---|---|---:|---:|---:|---|
| Barbarian | Wanderer | win 30:46.08 | 11/11 | 53.7% | 0s | 523 | unlocked |
| Barbarian | Warrior | death 27:54.80 | 8/9 | 0.9% | 137.68s | 436 | locked |
| Huntress | Wanderer | win 30:27.64 | 11/11 | 92.6% | 0s | 523 | unlocked |
| Huntress | Warrior | death 21:57.36 | 6/7 | 0.6% | 97.36s | 317 | locked |

## Local bottleneck hypothesis
Both Wanderer runs completed the Guardian and detached arm, with no low-HP seconds. Both Warrior players reached intended weapon evolution but died before the Guardian from ordinary Blood Zombie contact, not a boss-specific skill. Death Review in each explicitly recorded active boss target-priority at time of lethal contact. Huntress had 104–120 living enemies in samples at minutes19–21 and no movement upgrade, whereas Barbarian dropped to HP48/221 at 25min, HP44.6 at26, recovered to208 at27, then died at27:55; 137.68s low-HP across the run. This prioritizes examining existing Arsenal target-selection strategy (nearest-target versus persistent boss focus when ordinary enemies are crowding the player). Causality is not proven: the two classes have different builds, card sequences, and density. One pair per hero does not justify blanket scaling, stat buff or changing boss strength. No runtime patch recommended. An eventual same-budget, same-seed legal nearest-target or context-specific reversion via real Arsenal UI comparison would be the next test.

## Reproduction
`gb-release-balance/tests/village-earned-progression-audit.sh gb-release-balance145 gb-release-balance/results-145` sequential runner. `python gb-release-balance/tests/village-earned-progression-summary.py gb-release-balance/results-145 gb-release-balance/results-145/village-earned-progression.csv` validated all 4 route purchases, prior hash and outcomes. Full raw `results-145/village-earned-h{0,2}-d{0,1}.json`; setup short smoke passed. Exact runtime hash check remains unchanged after runs.
