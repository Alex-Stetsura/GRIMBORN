# GRIMBORN SOLO TEST.140 — Huntress Warrior legal strategy comparison

Exact independent TEST.140 source/test checkout `gb-release-balance140`, 1196 files matched to the integrated runtime at start, SHA256 manifest `results-140/baseline-files.sha256` hash `7bef1138d07f1f9425a967e802f7281d413427f95e83a95cc74150e26ca66bc6`. No source code, enemy stat, difficulty coefficient, upgrade generator, reward, build or save rule changes in this audit.

## Protocol
- Forest, Warrior, Huntress (normal starter unlock), default archetype. Same fixed-policy steering, seed offsets 4 and 5 (12764594, 12869323), actual 660 gold class purchases (damage3, regeneration2, life2, armor2), goal `multi` (Тайная очередь).
- Same existing card choice policy until actual selected primary evolution `p.evoMulti`. Test policy after it scores real offered cards: first Страж рассвета, Лёгкая поступь to 3 ranks, Броня to26%, Порыв воздуха to3 ranks, Регенерация to3 ranks; otherwise exact old scores. This is a strategy comparison, not a balance patch. No direct grants, forced cards, hidden future knowledge, stat buffs, rerolls, or changed RNG.
- Both policies use identical seed and wrapper. Each of four complete trials runs in its own sequential Node VM process to avoid memory pressure. Raw output contains actual choices and offers.
- Audit summary asserts every chosen card was offered; validates map/difficulty/class/archetype/goal, and spent amount. It identifies first actual divergent choice and stores final survival ranks.

Commands:
```sh
tests/forest-huntress-control-audit.sh [exact checkout] [results dir]
python tests/forest-huntress-control-summary.py [results dir] [csv]
```

## Final results (4/4)
| Seed | Baseline result | Time | Control/sustain result | Time | Bosses before → after |
|---|---|---:|---|---:|---:|
| 12764594 | DEATH, Fallen Knight contact | 25:41.40 | WIN | 31:30.04 | 8/8 → 10/10 |
| 12869323 | DEATH, Blood Demon contact | 17:48.48 | WIN | 30:49.00 | 4/5 → 10/10 |

All shared raw result fields of these two exact TEST.140 controls are strictly identical to the earlier TEST.139 runs. New fields only record policy and survival ranks.

| Seed | Minimum alive HP baseline → strategy | Time below30% HP | End HP strategy | Level strategy | Final speed | Armor | Regen ranks | Ward ranks | Gust ranks |
|---|---|---|---|---|---:|---:|---:|---:|---:|
| 12764594 | 1.0% → 61.6% | 115.52s → 0s | 165/165 | 39 | 100.3275 | 26% | 3 | 1 | 1 |
| 12869323 | 3.1% → 45.5% | 7.44s → 0s | 124.74/165 | 40 | 105.343875 | 19% | 2 | 1 | 0 |

Both strategies followed the unchanged primary recipe and first diverged at level12, with the exact same actual offers at that instant:
- Seed12764594, 184.76s: Чёрные вороны / Лёгкая поступь / Лунный чакрам. Control selected вороны, strategy selected Лёгкая поступь.
- Seed12869323, 184.52s: Лёгкая поступь / Луч бездны / Могильная цепь. Control selected Могильная цепь, strategy selected Лёгкая поступь.

The first new strategy actually selected two speed cards, two armor cards, three regen cards, one ward, one gust; second selected three speed cards, one armor, two regen, one ward, **no gust**. Every selected card was present in that actual offer; no defensive upgrades were guaranteed. Guardian roots cut through actual ranged attacks, both full Guardian victories. Final raw choice records and CSV validate actual spent 660, identical archetype, recipe and difficulty for all four.

## Conclusion
The existing progression and player decision space already support winning these two hard routes with 660 gold. This is evidence against a blanket Huntress buff or enemy nerf. Recommend improving optional, unobtrusive starter guidance for players who finish Тайная очередь but struggle with contact: prioritize movement speed and protection when actually offered, rather than always selecting the next damage weapon. The data does not establish a universal Warrior win rate, optimal choice order, or that a particular single card caused the victory. Controlled Node VM actual gameplay and legal choices only, no physical iPhone test or human win-rate claim.

Artifacts: `results-140/huntress-warrior-policy.csv`, four JSONs `huntress-warrior-policy-{0,1}-seed-{4,5}.json`, checksum manifest, harness and summary scripts.
