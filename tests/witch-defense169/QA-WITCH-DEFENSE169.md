# TEST.168: ordinary Witch, new earned defense-oriented route (audit 169)

This is one real-source native engine balance observation, **not a clear, not a paired causal experiment, and not a gameplay change**. Exact TEST.168 source commit `b7338ca3f199e50cbbd86968821d4bf2844cbb8c` / tree `7560bb82fffdbfcac3a53b17944d579d75d1248c`. Actual simulated menu, storage and gameplay update, 25 Hz, .28 s visible-input reaction time (390×844 modeled viewport); canvas not rendered. Physical iPhone/Safari, human playthrough and actual frame timing not verified. No user save accessed or changed.

## Predeclared distinct attempt, no reroll

The exact persisted profile produced by the real ordinary TEST.167 Witch loss is retained in `tests/witch-full168/witch-full-final-profile.json`, SHA256 `7873c5dfe23517c744db9d649665d8e3fd8424673789b66e3e6b328838231ddf`. It includes the genuinely earned Witch unlock, noheal win, prior campaign victories, and 262 gold. The earlier losses are not overwritten. New ordinary Forest Wanderer seed14335529 (offset19), not the earlier seed12869323. Two additional nodes purchased via actual enabled Witch class menu and immediately persisted:
- Оберег, armor rank3 (+4 p.p. over rank2), 120 gold.
- Эликсир, HP rank3 (+12 HP over rank2), 120 gold.
- 240 paid, 22 remaining. Existing Silent Bell, obtained scroll and older ranks remain.

Prior ordinary loss was abrupt late crowd collapse. This independent route gives first priority to genuinely selectable Страж рассвета (Dawn Guard) up to rank3; otherwise the identical existing focus/evolution-aware/sustain selection policy. Prior offers at levels6,22,24,30 did not imply any offer on this seed. Actual start normal run, hero6, default build, difficulty0, Lv1 XP0, no trial/HP setter, no free ranks, fabricated profile, gifts, reroll or injected combat state. Starting HP171, damage36.179, rate.50, speed84.296, range240. Predeclared source manifest, plan, predecessor, and route hashes recorded before starting the game process (`predeclared.sha256`). Prior setup-only manifest missing-file checks did not invoke the game. Exactly one gameplay process, complete honest outcome preserved.

## Result: ordinary loss at 31:06.12

- 1,866.12s, 9,138 kills, LV40, HP−0.69/171. All nine recurring bosses defeated (last at29:13). Actual Forest Guardian spawned30:00 with 16,400 maxHP; 10,988 remained at death. Two actual native required roots cut by interactions at rounded times30:51 and30:53. No false clear.
- Fatal ordinary Fallen Knight type3, contact, not boss hit: 9.3298HP before / resolved damage10.0184 / lethal applied9.3298. 156 accepted player hurt events. At29:00 HP166.4; at30:00 HP171, at31:00 HP72.1; total low HP (<30%)5.84s. This is another abrupt pressure collapse, **not proof** an accessible safe path existed at the fatal frame. Final armor .12, regen1.47, leech .04.
- Actual Dawn Guard offered and selected at level9 (100.08s), level21 (447.44s), no third offer. Real first two shield ranks blocked **55 actual hits**; 21 more defended by Silent Bell. No revives. Every one of 39 chosen cards verified against the rendered legal options and defense policy. Actual evolutions Адское пламя (Lv13), Цепи заточения (Lv26), Луна жнеца (Lv36).
- 3,567 actual Witch primary casts, 8,484 impacts, 8,483 accepted primary damage events totaling 328,372.175660. 80 actual coven activation receipts at full100 charge, 320 marks,320 delayed bursts,80 actual completion events; 389 accepted dashes.
- Normal loss total318, earned254, lost64, wallet22→276. Native ending profile equals persisted profile, existing eight campaign clears remain, victories[4,1,1,1,1,1,1,1] unchanged, all genuine roster entitlements remain. The isolated final profile SHA256 `fb0f14e2aeabfc86acfa83b6b79f7e4e6481814052b2ea51264e1c8595e1186d` is test data, not user data.

### Interpretation

The ordinary route reached the actual Guardian this time after clearing all recurring bosses; the prior ordinary Witch route stopped at27:36 before Guardian spawn. This demonstrates that two genuinely offered defensive ranks provided real blocks, and the existing Witch mechanics operate through the late phases under a defense-aware play policy. It does **not** isolate the effect of defense policy: seed, permanent ranks, actual offers and evolved weapons all differ. Neither ordinary route is a full win, and both failed to late ordinary contact despite high prior health. More earned progress or a different legal tactic could matter, but no guarantee, no blanket class nerf/buff, no economy alteration, and no repeat of these seeds. Do not select only positive outcomes; the exact defeat is useful evidence.

## Reproduction and immutable evidence

All files adjacent. `source-manifest.json` includes the index and all loaded real source files and harness SHA256. `verify-outcome.cjs` checks exact source path hashes against TEST.168, predecessor bytes/content, actual enabled menu purchases and persistence, all rendered offers/defense priority, true full-charge coven events, correct ordinary payout and absence of false victory. The public `outcome.json` normalizes only checkout path metadata, raw original separately retained in local proof archive; prior controller's historical console label "starter" means fixtureUnlock=false, not Witch is starter hero.

```sh
env EARNED_WITCH_PROFILE=<absolute predecessor.json> BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO=6 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_SEED_OFFSET=19 AUDIT_ROOT_AWARE=1 AUDIT_NO_BUDGET=1 BALANCE_LIMIT_SECONDS=2400 node witch-defense-route.cjs <exact TEST.168> <new output.json> 1
node verify-outcome.cjs <artifact directory> <exact TEST.168 checkout>
```
