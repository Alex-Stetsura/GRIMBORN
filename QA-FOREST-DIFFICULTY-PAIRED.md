# GRIMBORN SOLO TEST.139 — Forest difficulty audit, 660-gold legal preparation

This is a fixed-policy solo balance diagnostic, not a balance change or a human win rate.

The original .139 report already contained 24 Forest routes across 10 classes, and seven later prepared Huntress paths. This audit deliberately holds map, class recipe, controller, legal preparation and two seeds fixed across **Странник** and **Воин**, rather than reusing the mixed previous sample. Both heroes are normally unlocked, no QA unlock. Seed offsets 4–5: 12764594, 12869323. The 660 gold was spent through actual class menu purchases: damage 3 (255), regeneration 2 (135), life 2 (135), armor 2 (135); no injected combat ranks. Varvar selected Клинки жнеца and Huntress selected Тайная очередь from the real weapon plan. Upgrade choices were made from actual available cards, not forced. No Morbius scroll/ultimate purchased; no boss soul gifts accepted. The fixed controller may react to real visible attack ground, terrain, and mandatory Forest roots. Both tiers use identical controller settings; actual card paths and enemy density naturally diverge.

Commands: `tests/forest-difficulty-paired-audit.sh [exact .139 checkout] [results dir]` and `python tests/forest-difficulty-paired-summary.py [results dir] [csv]`.
Baseline source: clean TEST.139 runtime audit commit `21d6713316e50b47978c43114296be665195c4bb`. All runtime unchanged. Full raw JSON retains actual offers, legal purchases, boss and root times, minute progression, deaths and damage.

## Final results (8/8 completed)
| Hero | Tier | Seed | Result | Time | Bosses | Level |
|---|---|---|---|---:|---|---:|
| Варвар | Странник | 12764594 | WIN | 31:00.36 | 10/10 | 42 |
| Варвар | Странник | 12869323 | DEATH | 38:50.68 | 9/10 | 42 |
| Охотница | Странник | 12764594 | WIN | 30:39.92 | 10/10 | 41 |
| Охотница | Странник | 12869323 | WIN | 30:24.80 | 10/10 | 41 |
| Варвар | Воин | 12764594 | WIN | 35:37.00 | 10/10 | 42 |
| Варвар | Воин | 12869323 | WIN | 31:15.60 | 10/10 | 43 |
| Охотница | Воин | 12764594 | DEATH | 25:41.40 | 8/8 | 39 |
| Охотница | Воин | 12869323 | DEATH | 17:48.48 | 4/5 | 35 |

The first sample shows difficulty pressure: Varvar seed12764594 on Warrior had 136 damage events vs 86, min alive ratio .495 vs .799, took ~277 s longer despite same level. The second sample demonstrates why a blanket buff/nerf is not justified: Varvar on Wanderer cleared all nine recurring bosses before 1664s, was HP213/215 at guardian spawn, cut both roots by1826s, but spent ~530s in the final arena before skeleton contact death, Guardian still 3407HP. The same seed on Warrior won in75.6s after guardian spawn despite +25% guardian HP. More enemies killed (12295 vs9087 at 30m), better actual attack card outcomes (damage46.45 vs40.39, three legal Убийца великанов ranks vs none) and faster root removal (both by1816 vs1826s) are observed differences. This implicates final-fight/build variation and exposure, not a broad insufficient class base stat. For Huntress, both Wanderer routes won with min alive HP .883/.862; both Warrior routes died to ordinary contact pressure, at25:41 and17:48. First Warrior route defeated all eight spawned bosses, took212 HP-loss events vs18 on matching Wanderer seed and spent115.52s under30% HP; its regen1.77/armor.12 vs2.68/.19 and late enemy counts85–121 explain survivability pressure in this fixed route. The second Warrior route reached wave5, Marksman remaining53HP (out of6729) before regular Blood Demon contact death; HP was163/165 at960s but fell to108/165 by1020s, then died48s later. This does not prove a boss-specific or class-stat defect. Recommended next controlled comparison: use the same Warrior seeds with a legal sustain/crowd-control build or a larger actually purchased budget, not blanket enemy weakening.

No game balance edit was done from these outcomes. A test-only visible guardian approach/telemetry model was prepared but not counted as evidence; it was stopped to conserve memory during the combined release QA.

Controlled Node VM gameplay (390×844 reported viewport, 25Hz sim, 0.28 s simulated response), not physical iPhone, and no claim that all players can or cannot complete this difficulty. An interrupted OOM run is not included; only completed routes count.
