# TEST.166: genuine Witch unlock through earned permanent development

Exact source `9bc2281834a6bf79023ac4ee54a6ed2da860abf1` / tree `0ba5d4853507a16ea29d78131532439787ea7adb`, independent read-only runtime snapshot. All 257 index/script/harness files SHA-256 matched source before execution. No game source files, user save or release changed. The previous two native failures in `QA-WITCH-NOHEAL-TRIAL158.md` and `QA-KNIGHT-NOHEAL-COMPARISON158.md` are preserved; no reset/fabricated key or unlock. This is a **new earned-progression strategy** from the actual persisted post-loss Knight result, not a repeat of either pre-loss route. One predeclared actual attempt, no rerun. Seed12764594 offset4 retained for comparability; 25 Hz deterministic engine and existing 0.28 s visibility-aware input controller. Native means actual game source, actual UI and combat update logic in a modeled DOM/storage; no physical Safari/iPhone, human playthrough or browser frame rate claim.

## Earned start and real menu purchases

`earned-predecessor.json` exactly matches archived `tests/knight-noheal-comparison-158/knight-noheal-failed-profile.json` SHA6021e63c5db5181923182895887dfb71af39f39936582bb8b225dcd31ea57031. Actual prior failed trial payout produced wallet1724, hero4/5 legitimately earned, Witch6 locked, Forest victories3, all eight campaign clears, global HP/damage ranks3, Silent Bell and Morbius scroll already legitimately owned. All Knight permanent class ranks zero. Native normalized load structurally exact to archived profile.

Predeclared 18 real purchases through `characterProgression`, actual Knight class branch menu with button enabled, real `buyClassUpgrade`, checked exact price/rank and native persisted save after each item. No gold injection or free upgrade.

| Node | rank | paid |
|---|---:|---:|
| Grave Flesh (HP +18 each) | 4 | 410 |
| Grave Armor (+5 p.p. each) | 4 | 410 |
| Black Steel (damage) | 4 | 410 |
| Heavy Swing (rate) | 3 | 255 |
| Steel Steps (speed) | 2 | 135 |
| Shield Strike (dash) | 1 | 50 |
| Total | 18 | **1670** |

Wallet1724→54, existing Silent Bell retained. Actual ordinary class selection, Forest/map selection, Warrior and real `openChallenges`/`trialBegin('noheal',false)`; native starting lv1 XP0 and no-heal HP setter. Native initial HP292, damage42.092875, speed73.78, attack rate.49057344. Predeclared defense-first ranking in `earned-witch-trial.cjs`, only actual offered upgrade cards. No forced card, reroll or extra source change. Ward, armor, speed, bone shield/evolution and movement support prioritized; actual offers led to three genuine evolutions Книга долгов, Ураган and Цитадель костей rather than blades (not offered/chosen).

## Actual result: Witch obtained

WIN 2069.52s (34:29.52), HP61.49/292, LV41, 12,599 kills. All nine actual recurring bosses and final 20,500 HP Guardian defeated; final Guardian native death event at2069.52. 23 accepted HP losses sum230.509869, no HP gain, final armor.50, speed85.4095725. Actual `p.challenge.completed:true`, `failed:false`, `reward:'Ведьма'`; native `heroUnlocked(6)` and persisted `challengeHeroes[6]` true. 212 accepted dashes and104 actual ultimate activations. One legal full run, no retry. This proves an existing unlock path is achievable with earned development under this fixed engine/controller trial, not that every human/class/seed can clear it or that a balance adjustment is needed.

- 51,801 observations at native update/card/hurt boundaries, **0** absolute HP increases, positive sum0, no HP violation, no failed frames. Numeric old regen .15 never healed. Zero revive/flask/shop events, zero prohibited heal cards in 40 genuine screens /120 cards. No maxHP card selected in this lineage, the prior low-investment Knight report already separately proves maxHP increases without healing.
- 40 genuine ward blocks, 1,349 Bone Shield intercept events,16 Silent Bell activations; five innate front-shield triggers (min source-facing dot.47799; no recorded cone violation), two accepted hurts during Bastion. These are native event counts, not independent numeric mitigation A/B.
- Native payout522/522 (0 loss), actual wallet54→576, Forest victories3→4. Other seven victories and campaign unlocks preserved. Only normal gold/kills/bestiary/best/campaign and intended Witch unlock changed from purchased starting profile; exact ending profile equals native persisted profile. `witch-earned-profile.json` is byte-equal JS serialization of actual archived persisted profile, preserved separately (not user's save). Both prior failure archives remain unchanged.

## Post-unlock ordinary run and actual menu proof

Separate **short** ordinary Forest Wanderer exercise (fixed 240s, no further trial, no settlement/forced win), exact earned Witch profile, real menu hero selection/start and no fixtures/purchases. Initial Witch HP135 damage29.9 speed82 rate.50 range240. At240s HP135/135,360 kills,LV14,1/1 spawned boss defeated,20 dashes, no complete-run claim. Actual 449 primary hex cast events,533 impacts and533 accepted `analytics:damage-dealt` events with baseKind hex sum11375.89664. Native actual ordinary kills charged scroll; three `coven` activations at96.68s/168.32s/230.92s, 100 charge each before cast, cumulative kills124/231/347; four marks and four corresponding delayed bursts per activation (12 marks,12 bursts total), three actual ultimate end events. No injected HP or ultimate charge. This verifies short ordinary mechanics, not all Witch balance or visual animation per-device. The 240s run stops as intended (historical harness labels `TIMEOUT` for any cutoff); it is not a failure of unlock. Its generated profile was not substituted for the actual earned winning save.

Independent native menu proof with `@napi-rs/canvas`: real predecessor profile shows Witch card `ЗАБЛОКИРОВАН`, disabled, selection refused; real winning profile launches initially on Barbarian (hero0), shows Witch `ДОСТУПЕН`, actual `selectHero(6)` changes selected hero0→6 and `ВЫБРАН`. `startNormalRun(false)` begins Witch ordinary at135HP,29.9 damage, lv1, scroll available; no gameplay ticks or edited profile. Witch card's actual 160px native image bytes exactly match `GraphicsPacks.heroSprite(6,0,0,-1).toDataURL`. Before/after/selected actual generated HTML exported; native portrait exported; labeled proof board uses the unchanged actual portrait and statuses from real DOM, **not** a browser screenshot. Both source/noheal and new menu selection evidence use isolated archive only.

## Reproduction and immutable evidence

Evidence files are stored under `tests/witch-earned167/`. Source manifest has commit/tree and all 257 actual script/index/harness SHA256 values. `regression.cjs` for native menu proof independently checked exact SHA18c7ea2223e81deea82a8bd1f93f5be1cfe9dcc0efba303588305e75cdeb1290. To reproduce, provide exact baseline source and archive precursor; do not overwrite any user save:

```
env EARNED_KNIGHT_PROFILE=<absolute earned-predecessor.json> BALANCE_DIFFICULTY=1 BALANCE_MAP=0 BALANCE_HERO=5 BALANCE_TRIAL=noheal BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_NO_BUDGET=1 node earned-witch-trial.cjs <exact TEST.166> <new output.json> 1

env EARNED_WITCH_PROFILE=<absolute witch-earned-profile.json> BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=6 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_NO_BUDGET=1 BALANCE_LIMIT_SECONDS=240 node witch-unlocked-short.cjs <exact TEST.166> <new short.json> 1

node witch-native-selection.cjs <exact TEST.166> <artifact-dir-containing-the-two-real-profiles>
```

Historical harness prints `starter` when its fixture flag false; this is a harness label, not a claim Witch belongs to six starter heroes. Actual native roster gate and disabled-before/enabled-after proof establish intended behavior. No release/version bump or source fix proposed based on this evidence alone.

Public evidence copies of the two simulator JSON outputs normalize only the local checkout label; game rows and saved profile bytes are unchanged. The source manifest identifies the exact baseline and the checked public SHA256SUMS covers these copies.
