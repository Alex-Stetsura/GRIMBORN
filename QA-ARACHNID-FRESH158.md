# TEST.158 isolated fresh Arachnid — Forest natural mutations and viability

Exact runtime from commit 1073547e4b1e8a10f01769f9e77c29d5a5d926cb/tree88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3. Snapshot `gb-arachnid-158-base` comprises index and all its actual external scripts plus existing balance harness (257 paths). No root/public edit. Historical available .139 fresh Arachnid default/poison lost at1657.24s, spiderhunter/blades lost at2082.32s after reaching actual Guardian on seed12345678, both legitimate starter unlock; prepared late Abyss `.137`/`.138` used 3090 budget/late-map fixture, not equivalent. Morbius and Witch archived fresh routes QA-unlocked so not picked; Herald had earlier default/echoquake routes. Existing controlled Arachnid transformations are short fixtures and prepositioned stages, not naturally earned full routes. This is one new route with current .158 and predeclared common seed, not a direct strict comparison with .139.

Predeclared legal fresh ID8 (heroUnlocked accepts7–9), `spiderhunter` via actual HeroBuilds selection, Forest/Wanderer, actual blades goal via pause UI, seed12764594 offset4, zero rank/gold, no unlock or choice fixtures, no free upgrades or retry. Existing legal steering/visibility/defense/goal controller unchanged, actual native dash and auto abilities. Thin observational wrapper listens to actual cast and accepted-damage events and reads native stage/state after normal update(dt), no gameplay/RNG changes. Simulated 390×844 mobile layout with native logical W/H195×422; 25Hz and .28s simulated reaction; **not a physical phone/browser test**. Record internal mutation times for QA, not as player-facing description spoilers.

Reproduce from snapshot:
```
env BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=8 BALANCE_BUILD=spiderhunter \
 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 \
 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 \
 AUDIT_NO_BUDGET=1 node /tmp/gb-arachnid-158/arachnid-observe.cjs <snapshot> /tmp/gb-arachnid-158/arachnid.json 1
```

## Natural full outcome
WIN 1903.16s (31:43.16), level41, kills9184, all 10 bosses including actual Guardian HP16400 at1800s; root interactions1832/1834, Guardian defeated1903s. Final140/140 HP, min alive ratio .001 (rounded, ~0.1%, not zero), 63.44s below30%,134 HP-loss events,338 actual native dashes. HP at27m140,28m16.2,29m51.3,30m126.2,31m108.4, then victory, a near failure not proof that Wanderer is easy. Legal four evolutions: Клинки жнеца, Погребальная стая, Цепи заточения, Руническая засада; selected 2 armor,1 regen,2 vampirism,3 iron vow, no HP card. Final regen .68, armor .14, damage19, speed92. All actual offered and selected choices in raw JSON.

## Genuine signature activity by stage
| Internal natural stage event | QA time | Player level/kills | Model size (native logical) | Claw / spit / web casts | Accepted brood / pounce hits |
|---|---:|---|---:|---|---|
| Заражённый человек |0|1/0|36|125 /59 /0|0 /0|
| Мутант |90.00|8/117|41|317 /149 /0|106 /0|
| Полупаук |270.04|15/428|48|684 /315 /93|387 /0|
| Панцирный паук |600.00|25/1580|57|2940 /1299 /366|1768 /316|

All 6347 actual directed casts (4066 claw,1822 spit,459 web) correlated to visible enemy body at emitted cast time; 0 observed visibility/range violations. Max observed target distance claw97.973 (<98), spit182.842 (<185), web158.543 (<160). This checks native directed acquisition and actual chosen targets only, not later physical projectile collision, splash or minion/offscreen physical impact. Min web interval3.56s vs selected spiderhunter nominal3.55s. No web before form3; no premature brood/pounce hits before respective gate. Native pounce 109 starts/109 land flashes, accepted pounce hits316, min start gap9.24s (nominal≥9); 72 native boss-venom web refreshes,9 actual cocoon heal flashes. Actual accepted damage by kind retained in raw. Peaks poison24/stacks3/cocoons4/minions2/trail7, no violation of caps24/3/4/2/8. Telemetry field `stage3MitigationHits` counts 126 accepted incoming damage events while stage4 active, not independently measured amount mitigated; do not infer armor efficacy from count. No actual rendered art or real device visual claim.

One fresh legal strategy completed this specific seed at current build. It does not show average win rate, relative class balance or evidence requiring a blanket buff/nerf. No rerun or changes made.

SHA256:
- `arachnid.json` 4b574a5c550aaebd7b4bd46d98747d086d3a609f84e23fb90704e9b02e958666
- `arachnid-observe.cjs` cc1dca3822f2b7bf74b9456d0f8371b6bb7a3649eb34b336e4e154e9347871c7
