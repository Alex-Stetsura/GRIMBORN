# TEST.156 Fresh Necromancer Wanderer health-card policy comparison

Exact previously preserved `gb-156-base` from commit 29aea48f78e014fa8c8a44657bc9eb1e2df0ef29 (257 external script/index/harness paths verified byte-identical before run). Same engine, seed12764594, starter Nekromant/gravebind, Forest, Wanderer, zero permanent ranks and gold, no unlock fixture, legal `blades` plan, same movement and existing sustain/focus/cover/root policy. One attempt, no rerun. No game code, RNG, stats, card offers or unlock changes. Node VM 390×844, 25Hz engine/0.28s response, not real iPhone.

Predeclared single alternative choice rule: after seven blade ranks, preserve actual offered prerequisite Броня (when armor <.14) and Эволюция: Клинки жнеца; otherwise prefer real Живучесть (+25 maxHP) / Закалка (+20 maxHP) when maxHP <150. Once at least150, existing old score unchanged. No rerolls or forced ranks. Implemented only in a thin standalone test wrapper overriding score(name) inside the established legal harness, same actual offer strings and selectSkill input. See `necromancer-hp.cjs`.

Command (from root checkout):
```
env BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=1 BALANCE_BUILD=gravebind \
 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 \
 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 \
 AUDIT_NO_BUDGET=1 node /tmp/gb-starter-necro-hp-156/necromancer-hp.cjs ../gb-156-base /tmp/gb-starter-necro-hp-156/necro-hp.json 1
```

| Metric | Baseline | HP preference |
|---|---:|---:|
| Result | death 32:26.48 | win 31:07.72 |
| Enemies killed | 9323 | 9207 |
| Level | 42 | 41 |
| Bosses killed/spawned | 9/10 | 10/10 |
| Final Guardian | 6606 / 16400 HP remaining | defeated 1868 |
| Root hearts | E @1839,1841 | E @1836,1837 |
| Final max HP |110|135|
| HP loss events |131|61|
| Minimum live HP ratio |.015|.352|
| Seconds below30% HP |17.20|0|
| Final HP | -4.41 |68.70|

The first seven rank selections, offers and times are identical. At level9 (113.16s), identical actual offer was `Перо Эдрика, Могильная цепь, Живучесть`. Baseline selected chain; alternative selected Живучесть. This is the only health card offered in the diverged route; final HP135 rather than target150. Both achieved legal Клинки жнеца evolution. Further actual offers/choices diverged naturally with gameplay: variant included 5 ravens,5 hammer,4 chakram,3 boss slayer,3 raven eye; evolutions Клинки жнеца, Погребальная стая, Молот титанов; baseline had 5 grave chain/5 void beam/6 lightning, four evolved weapons. Variant final regen and armor identical (.84/.14), raw damage33 vs37.95 and lifesteal .01 vs .03. At28m variant HP102.3/135 among68 enemies vs baseline8.3/110 among66. Variant entered Guardian spawn at full HP, actual roots cut, then defeated Guardian. This observed legal strategy is an explicit counterexample to the notion that the tested Necromancer cannot clear Wanderer fresh. It does NOT prove that +25HP alone produced the win, or establish general class balance or human success rate, since all later paths diverge. Preserve baseline loss and variant win. No gameplay changes/nerfs proposed.

SHA256:
- prior untouched baseline `/tmp/gb-starter-wanderer-156/necromancer.json` 9c7a3f08717234bb354795183b766220533045489a04495d5e945af68dcf0d3c
- variant `necro-hp.json` a554eb454347bde3902d0f15a69a1b4d58c85550f59e7da434d0c07b387071d6
- private wrapper `necromancer-hp.cjs` 0ba1a08fa384b278050f1f14693b50ba8776132442e11b2d3f2e8a4809be474f
