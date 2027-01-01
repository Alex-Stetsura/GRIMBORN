# TEST.156 Fresh Forest Wanderer — paired starter comparison

Preserved .156 checkout `gb-156-base`, exact commit 29aea48f78e014fa8c8a44657bc9eb1e2df0ef29. Before testing, all 257 runtime/harness paths (index, its external scripts, the two harness modules) were compared byte-for-byte against the commit, zero mismatches. Game source unchanged, no publication. Node VM, 390×844, 25Hz update/0.28s response, not a physical iPhone test.

One run/class on Wanderer, predeclared seed 12764594, same exact legal controller/goal as the previous .156 fresh Warrior audit. Zero initial permanent stats/gold, no fixture unlocks or forced upgrade cards, no retries. Barbarian default and Necromancer gravebind. The actual legal Клинки жнеца goal was reached in both runs. Reproduction: previous QA-STARTER-WARRIOR156 command, set BALANCE_DIFFICULTY=0 and checkout to ../gb-156-base; keep all other flags unchanged.

| Hero | Wanderer outcome | Warrior outcome | Wanderer min alive HP | Warrior min alive HP | Wanderer below 30% HP | Warrior below 30% HP |
|---|---|---|---:|---:|---:|---:|
| Barbarian | WIN 30:55.44, 10/10 | DEATH 20:37.72, 6/6 | .433 | .023 | 0 s |164.64 s |
| Necromancer | DEATH 32:26.48, 9/10 | DEATH 17:12.44, 5/5 | .015 | .079 |17.20 s |64.64 s |

## Barbarian (Wanderer)
- 9197 kills/lv41, 106 HP-loss events, final HP168.22/175. All recurring bosses and actual Forest Guardian defeated. Guardian spawned 1800 at16400HP; root hearts cut using actual interaction at1819/1821; Guardian defeated1855. Final build included Клинки жнеца, Луна жнеца, Разлом бездны, Цепи заточения; selected 1 armor/1 regen/1 vampirism/3 shadow step/3 iron vow/1 dawn guard. Final regen .50, armor .17. The Warrior same policy and seed selected a different legal build and failed to sustain ordinary crowd pressure; the difference is a realized route, not a fixed-stat comparison.

## Necromancer (Wanderer)
- 9323 kills/lv42, 131 HP-loss events, fatal ordinary Skeleton contact at1946.48; prehit HP4.343 resolved8.752. Guardian spawned at1800 with16400HP, both roots cut via E at1839/1841, remaining6606HP; 9/9 preceding recurring bosses defeated (all encountered). Max HP110, selected 2 armor/2 regen/3 vampirism/3 shadow step/3 iron vow, four actual evolutions, final regen .84/armor .14. Health, mitigation, and mobility were offered at multiple points but weapon/evolution choices sometimes won scoring; no health card taken; max HP110 instead of Warrior130. Last sub-30% episode before Guardian included 66 enemies and HP8.3 at28m, recovered to110 at29m, then 96.8 at30m, 88.7 at31m, 93.6 at32m. Fatal ordinary contact followed at32:26 while Guardian remained alive. Final encounter failure may reflect low max HP, repeated contact or controller choices, not a proven Guardian or collision defect. Actual fatal coordinates show contact distance about10.12 (rounded positions, <13), consistent with the earlier targeted native radius audit; does not establish a safe escape path then. No further repeat or game balance change.

The sample shows improved reach on base difficulty for both classes compared to Warrior, but one failure on Wanderer and divergent actual offers do not justify categorical class balance conclusions. Next steps, if desired, may compare a predeclared legal defensive/mobility selection policy under matched conditions rather than force upgrades or change enemy values. All runs preserved including losses.

Raw evidence SHA256:
- barbarian.json 82da979649b05087acfbb739f096a6111f351ff9e7417872f44f4307a05d5efc
- necromancer.json 9c7a3f08717234bb354795183b766220533045489a04495d5e945af68dcf0d3c
