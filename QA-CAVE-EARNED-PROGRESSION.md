# TEST.142 — Cave earned-progression comparison

Scope: solo, two heroes, seed 12764594, Wanderer vs Warrior. Exact isolated copy `gb-release-balance142`; 119692-byte source manifest SHA256 `9a2d06c1a7027f44847d47bf7427635a2e2dd451fc8c6b0ddc670995e1ab090d` verified against .142 root prior to execution. No runtime, publication, or game-card changes. Native deterministic VM, viewport 390×844, dt .04, fixed auto-target/cover/focus/warning policy; not real phone, not human play.

## Real legal progression context
The fixture reconstructs, rather than transfers a user save, two previously demonstrated Forest Warrior wins on this seed. `forest-d1-h0.json` and `huntress-warrior-policy-1-seed-4.json` each record all 10 bosses defeated, 522 earned gold, historical legal spend 660. Cave starts locked, opens through CampaignProgress.recordClear(0), AncientHeart from proven Forest Guardian is reconstructed and equipped via real relic menu. Same context in each pair: 660 historical class purchases, 420 Cave mastery purchases out of earned 522 (damage, HP, armor each 60+80), 102 reserve. All cards taken from actual offers, with goal Blades for Barbarian and Multi for Huntress, and the known legal post-Multi control policy for Huntress. No forced ranks. Summary validator asserts real prior artifacts, purchases, available cards and actual unlock on win only.

| Hero | Tier | Result | Bosses | Minimum alive HP | Low HP (s) | Relic spent | Net payout | Village opened |
|---|---|---|---|---:|---:|---|---:|---|
| Barbarian | Wanderer | win 33:50.80 | 10/10 | 46.5% | 0 | No | 463 | Yes |
| Barbarian | Warrior | death 18:11.52 | 5/6 | 1.9% | 63.60 | Yes | 232 | No |
| Huntress | Wanderer | win 31:10.96 | 10/10 | 60.2% | 0 | No | 434 | Yes |
| Huntress | Warrior | death 11:19.52 | 3/3 | 0.3% | 72.16 | Yes | 143 | No |

## Observed bottleneck, not a balance diagnosis
All four reached the intended weapon evolution. Warrior Barbarian entered sustained HP decline between 15 and 18 min (208/218 at 15 min, 149/218 at 16, 97/218 at 17, 9.1/185 after resurrection at 18). Fatal attack: Acid Colossus Acid salvo. 5 prior recurring bosses defeated. Warrior Huntress declined from full HP at minute 8 to 109/165 at 9 and 25/165 at 10, despite all 3 bosses defeated. After relic resurrection, fatal ordinary Cave Troll ground slam at 11:19.52. This is evidence of sustained HP pressure before the Guardian, despite progression and legal evolutions, not proof either attack is unavoidable or a game-wide difficulty fault. Random cards/encounter sequence vary under difficulty even with the same seed. In Warrior Huntress acquired 1 speed, 1 ward and 1 gust rank vs Wanderer 2 speed, 1 ward and 5 gust; Barbarian both had speed rank0, Warrior gust0 versus Wanderer gust5. This suggests comparing actual existing movement/crowd-clear card choices on an identical Warrior seed before considering anything else. One pair per hero insufficient for stat changes; no runtime patch recommended.

## Reproduction
From workspace root: `gb-release-balance/tests/cave-earned-progression-audit.sh gb-release-balance142 gb-release-balance/results-142`, single sequential runner; `python gb-release-balance/tests/cave-earned-progression-summary.py gb-release-balance/results-142 gb-release-balance/results-142/cave-earned-progression.csv` validated 4/4. Raw route files `results-142/cave-earned-h{0,2}-d{0,1}.json`; all choices, prior report hashes, results, timestamps, damage events and minute telemetry preserved. Ten-second smoke passed before full runs. Net payout excludes the 102 reserve. All runtime hashes preserved.
