# TEST.158 isolated fresh Herald — normal Forest, native shout, echoquake and viability

Exact runtime from commit 1073547e4b1e8a10f01769f9e77c29d5a5d926cb/tree88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3. Existing preserved `gb-arachnid-158-base` snapshot (257 index/script/harness paths). No root/public edit. Historical .139 fresh Herald default/tollBell loss at572.04s and echoquake/blades win at1879.80s used older build and seed12345678, not a strict comparison. No current .158 full legal fresh Herald route was in archive.

Predeclared single actual fresh ID9 (heroUnlocked accepts7–9), echoquake variant via actual HeroBuilds selection, Forest/Wanderer, blades goal selected using actual pause UI, seed12764594 offset4, zero rank/gold, no unlock or choice fixtures, no free upgrades or retry. Existing legal steering/visibility/defense/goal controller unchanged, actual native dash/auto basic shout. Normal fresh profile does NOT own the 500-gold Morbius scroll (`heroUltimateUnlocked()` false); no fake unlock, no ultimate supposed in this test. Simulated 390×844 mobile layout with native logical W/H195×422; 25Hz and .28s simulated reaction; **not a physical phone/browser test**. Thin test observer listens to actual cast and accepted-damage events and snapshots ordinary enemy positions around synchronous original `shoot` call, passing original arguments unchanged. Does not adjust movement, stats, card offers or RNG.

Reproduce from snapshot:
```
env BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=9 BALANCE_BUILD=echoquake \
 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 \
 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 \
 AUDIT_NO_BUDGET=1 node /tmp/gb-herald-158/herald-observe.cjs <snapshot> /tmp/gb-herald-158/herald.json 1
```

## Actual natural run
WIN 1856.80s (30:56.80), level42, kills9203, all 10 bosses including actual Guardian HP16400 at1800s; root interactions1830/1832, Guardian defeated1857s. Final136.58/165HP, minimum alive ratio .345, zero seconds below30%,83 HP-loss events,332 actual native dashes. HP at27m165,28m101.5,29m165,30m149.3. Selected actual three evolutions (Клинки жнеца, Копьё вечности, Молот титанов); actual 1 Закалка +20HP, 2 armor,1 regen,4 vampirism,4 shadow step,3 boss slayer; final regen .50, armor .14, damage30.4175, speed76. All actual offered and selected choices preserved. No mystery scroll from rewards, ultimate locked start/end and zero charges/uses.

## Native shout vs physical circular attack
- Actual base shout `chapaEcho`: 2300 casts/2300 native calls, directed selected target max107.944 below108 reach, zero visibility/range failures. Min cast interval .80s.
- Physical circular AoE `halfArc=π` consumed 13771 accepted hits (265275.36 applied enemy HP), max actual hit distance107.992 within108, no blocked or out-of-range actual hits. 45 physical hits outside `visibleCombatBody`; center/radius check of genuine 360° attack permits a peripheral enemy at this simulated world's edge. This is not offscreen direct target acquisition: selected targets all visible. Do not claim all physical AoE hits are onscreen or paper over this distinction.
- Native echoquake every-third effect: 766 eligible third casts (floor(2300/3)); 676 actually displaced surviving bodies, 1851 individual moved mobs. Max4 moved ordinary enemies per cast and max25 world units (float rounding); zero boss movement, zero moved enemy originally beyond90 radius, zero unexpected movement on other casts. This is an observed push measured synchronously before/after actual native call, rather than a count inferred solely from cast count. An empty third-cast pulse can legitimately move no survivors. Signature bell technique not learned (actual signatureStatus bell0/3, veil0/1); no fake unlock.

This confirms the specific ordinary route and class mechanic behaved distinctly with a legal build in one seed. It does not show average win rate, full all-difficulty class balance, or need for blanket buffs/nerfs. No rerun or changes made. An actual ultimate test would require legally earned scroll purchase in a separate genuinely prepared profile, not this zero-meta profile.

SHA256:
- `herald.json` f06147dc83b530c22a4dc80c010989a521c1cdc56bb10e6a2cb6dc27510d38fc
- `herald-observe.cjs` 583dc8bcc50e11789a8e493d05fb60318d0eaa8fac46a5e048d68934b7370887
