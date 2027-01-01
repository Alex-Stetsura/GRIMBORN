# TEST.143 Cave Warrior: one legal defensive opening card

Stable .143 exact isolated `gb-release-balance143` source manifest SHA256 `9d4b3ecd02a7e43a1301dd5da8836174cd28a496972a8e118560b9e3a810225b`. All files rechecked unchanged after audit. Native 390×844 deterministic controller, 0.04 s step, not real phone. Four sequential full routes, no runtime or publication changes. Both .143 control records reproduced every common field of the .142 controls, not just outcome.

## Design
Same previous Forest wins, 660 prior purchases, 522 actual prior award, 420 Cave mastery purchases, 102 reserve, AncientHeart actual earned relic equipped. Same seed 12764594, Warrior, default archetype, movement/upgrade scoring unchanged except one optional level-2 actual offer: Barbarian «Лёгкая поступь», Huntress «Живучесть» (+25 HP). After that selection the original scoring continues. Both actual offers identical in each pair at level 2, no forced upgrades. Candidate choice changes subsequent card/encounter sequence, so results are trajectory comparisons, not proof of isolated card effect. All records validated for identical purchase log, relic, seed, actual choices; source hashes unchanged.

| Hero | Policy | Result | Bosses | Low HP | Net payout | Fatal attack |
|---|---|---|---|---:|---:|---|
| Barbarian | control: Blades | death 18:11.52 | 5/6 | 63.60s | 232 | Acid Colossus Acid salvo |
| Barbarian | defensive opening: speed | death 19:23.72 | 6/6 | 115.56s | 259 | Crystal Sentinel beam |
| Huntress | control: Multi | death 11:19.52 | 3/3 | 72.16s | 143 | ordinary Cave Troll ground slam |
| Huntress | defensive opening: HP | death 28:20.60 | 9/9 | 196.28s | 406 | ordinary Cave Troll ground slam |

Both candidates still used AncientHeart and died before Guardian. Barbarian reached Blades evolution at lvl10 vs lvl9, Huntress Multi evo at lvl9 vs lvl8. Barbarian +72.20 sec, +1 recurring boss; Huntress +1021.08 sec (17:01.08), +6 recurring bosses. Huntress candidate made it much further, but had different later weapons (Fire and Blades evolutions, no longer Soul Eater) and survival ranks, so neither early HP alone nor its exact numerical value is established as cause. Barbarian candidate speed1 vs0, regen1 vs4, ward2 vs1, gust0 in both. Huntress candidate speed2 vs1, regen4 vs1, ward0 vs1, armor.185 vs.115, gust0 vs1. No guaranteed win, no universal advice, no nerf or stat buff justified from one seed.

## Reproduction and evidence
`gb-release-balance/tests/cave-earned-defense143.sh gb-release-balance143 gb-release-balance/results-143` runs one native process at a time. Full raw `results-143/cave-defense-h{0,2}-p{0,1}.json`, summary `results-143/cave-earned-defense143.csv`, exact source manifest `results-143/runtime-files.sha256`. Controls and choices checked against .142 results. Short candidate smoke verified level-2 legal speed card before full routes. No further heavy work started.
