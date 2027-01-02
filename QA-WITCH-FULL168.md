# TEST.167: one full ordinary Witch playthrough from genuinely earned development

This is an observed native engine balance sample, **not a successful full clear and not a game change**. Exact source commit `8a281b618b7d543c0f85c0330a0e773d63d5f3a2` / tree `6aaa595066ce76688c6b1f93fe27bd0362da6580`. The real game source, simulated storage/menu and gameplay update were used, at 25 Hz and 0.28 s visible-input reaction time (390×844 modeled viewport). Canvas was not rendered; physical Safari/iPhone, human playthrough and frame-time performance are unverified. No source, user profile or prior proof was changed.

## Predeclared independent attempt, no rerun

The test starts from the byte-exact persisted profile produced by the real earned Witch unlock in TEST.166 (in `tests/witch-earned167/witch-earned-profile.json`, SHA256 d557f2ef9de04e45dbd5c4318f29d6ee113523e426570e52be12e77bc4f1e2b4). Previously proven noheal victory and unlock, as well as earlier failed trials, all remain intact. This is a new ordinary Forest Wanderer full route with seed 12869323 (offset5), **not** a retry of the noheal unlock or short post-unlock run.

The starting earned gold is 576. Through the actual Witch progression branch UI the test made nine valid and persisted purchases; each rendered purchase button was enabled and every rank/cost/storage write affirmed:

| Permanent node | Number / final rank | Gold spent |
|---|---:|---:|
| Elixir (HP) | 2 | 135 |
| Curse (damage) | 2 | 135 |
| Ward (armor) | 2 | 135 |
| Life Potion (regen) | 1 | 50 |
| Night Wind (speed) | 1 | 50 |
| Witch Circle (area) | 1 | 50 |
| Total | 9 | 555 |

Remaining wallet 21; earned Silent Bell relic and already genuinely purchased scroll retained. Actual ordinary hero/menu/map/difficulty selection and normal start; hero6, level0, starting level1 XP0, no trial/noheal HP setter or unlock fixture. Starting HP159, damage36.179, speed84.296, rate0.50, range240. No forced card, reroll, free permanent rank, curse gift, portal or injected combat state. The original legal campaign controller was predeclared with visibility-aware movement/cover/telegraph/root interaction, sustain and actual offered recipe choices. All 37 chosen cards matched the actual three rendered options. No stats adjusted.

## Result: ordinary loss at 27:36.08

- 1,656.08s, 8,127 kills, LV38, HP−2.12/184, 7/9 recurring boss deaths. Remaining Fallen Marshal 821/3807 HP (wave4) and Ash Executioner 11274/14739 HP (wave9). The final Guardian had not spawned. Actual DeathReview terminal event was ordinary Skeleton source type0, contact attack, not a boss hit. Before1,656.08 fatal contact HP2.963, resolved damage5.082 (lethal applied HP2.963).
- 197 actual player hurt events. The last minute sample at27:00 was HP131.6/184; only 8.48s total under30% health. The final pressure was a sharp collapse rather than uniformly low HP. No conclusion that a safe path existed at the fatal frame; no claim that contact or boss damage was defective. At finish armor .15 and regen1.03, speed84.296. Actual 20 Silent Bell defenses, no revive.
- Three actual evolutions, selected from genuine offers: Погребальная стая (level12), Копьё вечности (level24), Грозовой разряд (level33). This controller favored existing invested weapons/recipes; earlier legal defensive options (e.g. Страж рассвета) must not be retroactively treated as chosen. Specifically Dawn Guard was offered at levels6,22,24,30 and never chosen because current fixed policy preferred Raven, ritual cadence, evolution and lightning respectively. No claim a different build would necessarily win. Normal legal strategy space exists.
- 3,132 actual Witch primary cast events, 8,459 impacts, 8,456 accepted primary damage events totaling310950.226110; 67 genuine coven ult activations, all at real 100 charge, 266 marks/265 actual delayed bursts, 66 completion events. The final activation started at1654.68s; its second mark at1655.72 was still unburst when the run ended at1656.08 (scheduled delay .55s). No false ultimate completion. 346 actual dash receipts.
- Normal loss payout total302, earned241, lost61, wallet21→262. Native in-memory ending profile exactly equals actual persisted profile. The eight original campaign victories preserved, Forest victories4→4, Witch/other earned roster flags unchanged. No false win/reward. New result profile is a separate synthetic test archive, not user data.

### Interpretation

The short earlier ordinary Witch proof established basic operation, and this run exercises real Witch mechanics for nearly 28 minutes including three actual weapon evolutions and sixty-seven real ult activations. It does **not** establish full clear viability on the selected affordable build. One ordinary seed and one fixed selection/movement policy cannot justify a global class buff/nerf, enemy pressure change or discount. Preserve honest loss and all selected options; consider a separately predeclared future strategy only from real earned progression and meaningful distinct defense investment, not a rerun of this seed looking for a win. No change or release claimed from this audit alone.

## Reproduction and immutable evidence

All files adjacent. `plan.txt` and frozen `witch-full-route.cjs` were hashed before the run. `source-manifest.json` includes the index and all loaded source scripts/harness path hashes. After execution `verify-outcome.cjs` validated source hashes against the original checkout, exact predecessor and actual menu purchase receipts, all selected offers, all real 100-charge ultimate activations, retained roster, absence of false victory and exact payout/persistence. Existing simulator historically prints 'starter' for fixtureUnlock=false; this means no synthetic unlock fixture, not that Witch is a starter hero. Public `outcome.json` normalizes only workspace checkout metadata, preserving all gameplay results/profile bytes. Raw original archived separately. No retry; all outcomes preserved.

```sh
env EARNED_WITCH_PROFILE=<absolute predecessor.json> BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=6 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_SEED_OFFSET=5 AUDIT_ROOT_AWARE=1 AUDIT_NO_BUDGET=1 BALANCE_LIMIT_SECONDS=2400 node witch-full-route.cjs <exact TEST.167> <new output.json> 1
node verify-outcome.cjs <artifact directory> <exact TEST.167 checkout>
```
