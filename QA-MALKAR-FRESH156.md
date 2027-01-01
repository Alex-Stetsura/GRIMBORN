# TEST.156 Fresh Malkar Wanderer — Forest actual anchor/recall and directed bind audit

Preserved .156 source from commit 29aea48f78e014fa8c8a44657bc9eb1e2df0ef29 (same gameplay baseline as .157 visual pass; not represented as a .157 phone test). Predeclared single comparable seed12764594, Forest/Wanderer, legally unlocked hero7 (`heroUnlocked` treats slots7–9 as unlocked), zero permanent upgrades/gold, existing veilward archetype and legal blades weapon plan. No map/class unlock fixture, no forced upgrades. Archived .139 fresh Malkar standard/multi failed both recorded seeds; veilward+blades succeeded once with 92 native returns on a different earlier seed. No retry; this seed was selected for comparison with prior .156 fresh starters, not because of a winning historical result.

Existing legal campaign controller plus established `AUDIT_MALKAR_RECALL=1`. For visible active echo only, actual dash() invokes native recall when player is in near danger and anchor visibly safer, with existing terrain path check. It uses no fabricated escape or injected positions and does not change RNG, game source, damage, offers, or rules. Read-only bounded test observer calls original Malkar.weave/recall with unchanged args and captures native `analytics:damage-dealt`, direct target and anchor geometry and new existing echo line FX; no game code edited. Independently accepted target coordinates were checked in actual `visibleCombatBody`; native full viewport with 390×844 simulated layout and `W/H=195×422` logical world units (existing `resize` divisor2). Not physical Safari/WebKit or iPhone, no claim of native app. Actual harness simulation 25Hz and .28s simulated reaction; does not drive real touchscreen. Physical recall-segment hit counts separated from targeted weaves, not constrained as direct single-target acquisition.

Reproduce from current checkout with preserved .156 runtime `../gb-156-base`:
```
env BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=7 BALANCE_BUILD=veilward \
 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 \
 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 \
 AUDIT_NO_BUDGET=1 AUDIT_MALKAR_RECALL=1 node /tmp/gb-starter-malkar-156/malkar-observe.cjs ../gb-156-base /tmp/gb-starter-malkar-156/malkar.json 1
```

## Result
Death 32:00.48, level41, kills9290, 9/10 bosses. Actual Guardian spawned HP16400 at1800s, both roots cut via E at1881, remaining3493HP. Hero max105, finalHP−1.72, minimum alive ratio .119, 23.56s under30%, 145 loss events. Actual upgrade offers selected 7 blades, 5 regen, 5 void beam, 5 chakram, 4 shadow step, 3 vampirism, 3 ritual tempo, 3 hammer, 2 armor and three achieved evolutions (Клинки жнеца, Разлом бездны, Луна жнеца); no health card selected. Final armor .14, regen1.56, speed79, damage29.9. At 30:00 HP102.2/105 amidst66 enemies; 31:00 HP105 amid16; 32:00 HP13.2 amid14. Fatal actual Guardian contact at prehit14.36 HP, resolved16.08, reported center-distance about24.93 (< native big contact27), boss focus active. This is not a stale/offscreen targeted attack finding, nor proof that an escape was possible at the death. Both roots were cut, but much later than other starter routes; next strategic comparison could consider returning primary focus toward ordinary crowd when needed or a legal survivability selection, not blanket combat nerfs.

## Native Malkar mechanics observed
- 369 native anchors created. 72/72 recall attempts succeeded through actual dash input; 20 independently accepted recall-segment damage events.
- 3192 main weaves, 3187 with accepted primary target. Maximum observed main target distance239.619 below range240; zero main selection violations of actual visibility/range.
- 838 echo binds, all with actual accepted target, 682 targets distinct from primary. Maximum echo observed distance207.538 below 90% cap216. Echo visibility, source position and target range 0 violations. `accepted target` means observed accepted enemy-coordinate match in the authentic weave; when echo and main share target the observer does not claim per-source damage attribution.
- 5226 accepted directed weave damage events (including third-knot secondary hits); zero accepted targets violating actual visible body detector. The visible-body rule includes edge overlap, not target center strict rectangle. Not evidence of every screen/zoom/orientation or all area/secondary weapons; those are separate physical mechanics. No visual/copy-opacity claim from this simulation.

This route confirms actual native copy/recall/directed bind activity instead of just a generic auto-attacking controller; it failed a final fight in this one seed. No blanket class/boss balance inference and no changes published.

SHA256:
- `malkar.json` cdab6d50fa475b788e47d544b8ec31e95adc63c82dfec84b6b06b88a9a7c0f36
- `malkar-observe.cjs` 61175eb13edabc2a86e64046a016cfe27e10e3b4c8eb4e8e66c473ef3351a0a9
