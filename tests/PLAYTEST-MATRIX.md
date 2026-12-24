# GRIMBORN solo QA: reproducible balance and earned campaign journey

This is **test tooling only**; not part of game loading. Never use a player's actual save, or mix TEST1 and TEST2 ledgers. Every hero is enabled in the synthetic roster strictly to permit testing all classes. No free gold, unlocked lands, artificial HP, invulnerability or instant wins in journey mode. A separate 660-gold fixture is exclusively for matched balance testing, not campaign progression.

## Run

Node.js (no dependencies). Use an isolated directory outside the game source for the QA ledger and raw replay metrics, with a different ledger for each branch's save format.

```sh
node tests/hourly-playtest.cjs --root /path/to/TEST2 --ledger /path/to/qa/t2/ledger.json --runs 10 --workers 2
node tests/hourly-playtest.cjs --root /path/to/TEST2 --ledger /path/to/qa/t2/ledger.json --mode status
node tests/hourly-playtest.cjs --root /path/to/TEST2 --ledger /path/to/qa/t2/ledger.json --mode matrix --runs 10 --workers 2
node tests/hourly-playtest.cjs --root /path/to/TEST1 --ledger /path/to/qa/t1/ledger.json --runs 10 --workers 2
```

- Default journey: one persistent profile for each of the ten heroes, sequential rounds of one run per hero; earned gold and normal rank purchases carry across runs. Begin on the first map; advance chapter only on a genuine clear and lawful unlock/purchase, and make higher-difficulty attempts as progression permits.
- Matrix: independent Forest batches across all heroes, three difficulties and zero/660 gold fixtures. Each 60-entry cycle tests every combination on a common seed; another cycle changes the seed. Fixtures and outcomes never modify journey wallets.
- Resumable: a pending queue and atomically updated ledger preserve progress per trial; each result has a raw JSON with minute stats, actual engine damage events, last hit, boss times, weapon damage, upgrades, kills/level, earned gold, rank purchases and story scenes. Keep the ledger and its sibling `runs/` directory private; do not commit them. After a confirmed crashed execution only, remove its stale lock and restart same command.
- Loads actual index game scripts in a VM, drives fixed update steps (40 ms) using seeded game RNG, visible warning avoidance, steering, legal dashes and permitted menu choices; no rendering. A fixed synthetic player is not a human skill estimate, iPhone FPS measurement or proof of audiovisual quality. Result/difficulty claims must compare same build, policy, seed, hero and map. Story journey uses actual story choices and settlement. TEST1 QA branch's unconditional unlocks are neutralized **only inside the VM** and a clean start fails if the late map is free; ordinary game files unchanged.

## 24 December baseline (TEST2 0.7.2; fingerprint 02ffbd29795680f4)

Actual engine. Wanderer Forest, no permanent ranks, two independent seeds:

| Hero | seed 12345678 | seed 12450407 |
|---|---:|---:|
| Варвар | WIN 31:14, 428g | death 27:35, 251g |
| Некромант | WIN 31:06, 478g | death 10:32, 107g |
| Охотница | death 16:23, 149g | death 21:22, 157g |
| Морбиус | death 10:08, 76g | death 16:46, 172g |
| Берсерк | WIN 31:10, 578g | death 09:23, 91g |
| Проклятый рыцарь | death 11:47, 114g | death 18:24, 140g |
| Ведьма | death 12:09, 136g | death 09:53, 74g |
| Заклинатель | death 19:12, 205g | death 16:37, 131g |
| Арахнид | death 11:07, 120g | death 15:53, 127g |
| Глашатай | WIN 31:16, 453g | death 09:37, 72g |

4/20 wins (20% synthetic player), 4/10 first seed and 0/10 second seed. All four victories killed ten bosses; test repeat under a second independent policy/seed set before tuning. First complete ten actual story journeys generated 2,737 gold across unrelated QA wallets and four first-map seals; all six deaths saw first-death scene. No cross-character transfer. Cave unlocked for genuine winners. A separate TEST1 isolation probe on older solo fingerprint 1f7fe3c344a00e3f starts with 0 gold and one map only (Barbarian, 11:00 death, +53, first-death scene).

Matched Huntress seed 12345678, normal four-node menu purchases for exactly 660 gold (HP3/attack2/rate2/armor2):
- Warrior zero: 12:05, 2,840 kills, 3 bosses; 660: 16:59, 5,561 kills, 4 bosses. Survival +40.6%; no win.
- Nightmare zero: 04:00, 372 kills; 660: 05:39, 617 kills. Survival +41.2%; no win.
- Independent no-rank Warrior Barbarian: 11:04; Nightmare Necromancer: 04:45. Insufficient sample to tune higher tiers.

Rejected candidate: +0.12 innate regen for six weaker classes, Wanderer only (12 matched tests, zero wins; caster second seed actually worse). An independent more defensive choice policy on Huntress, Witch and Arachnid gave inconsistent survival and zero wins (6 attempts). No production gameplay change justified. No uniform enemy/player speed change.

Economy: first-seed winners earned 428–578, unsuccessful runs 76–205; on Warrior, Huntress earned 129–199 with and without permanent investment. This makes earned hero-rank progression and free seal unlocks meaningful without requiring a fake grant. Re-evaluate sustained 600–800 investment and completion rate rather than declaring the higher tier solved.

## Next balance actions

1. Prioritize readable first-10-minute danger cues, then paired early-upgrade offer test (one useful defensive choice, not a free rank); identify encounter/contact deaths with the exact engine event ledger.
2. Compare class-specific escape/area control and ranged focus policies, not just flat regen/speed. No shared movement speed buff.
3. Add optional first-run training feedback and end-of-run explanation of death/damage/neglected upgrades using recorded analytics. Preserve story and controller mechanics.
4. Continue round-robin actual story journeys and independent mirrored seed matrix; require replicated evidence before changing any candidate. Validate human 5/10 Wanderer completion target and two harder tiers on real phones separately.
