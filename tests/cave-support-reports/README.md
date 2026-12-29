# Cave geology QA, isolated .24 candidate
Source base: local f147adb154235dd25f7e307a804ecfd4d6fb7949, exact published tree 8b69b7272b890471be500a34325af0cde87f1658 (remote 8651d15315c56a9f96ec4a55f904967f5dbe1b63).
No production site was deployed from this checkout.

## Full campaign pilot
```sh
BALANCE_MAP=1 BALANCE_HERO=2 BALANCE_PROFILE=strongSustain BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_SUSTAIN=1 CAVE_ROUTE=safe CAVE_LURE=1 node tests/cave-support-route.cjs . qa/safe.json 1
```
Other runs use CAVE_ROUTE=none/LURE=0 or risk/LURE=1. The repository's native deterministic balance pilot uses only legal movement, dash and upgrade UI selections (0.28 s reaction, .04 s update, 390x844). This is not a fresh/no-upgrade run: permanent Huntress ranks damage/regen/HP/armor 4 each, price 1,640. No in-run stat or position modification. Seed 12345678, Wanderer.
- none: WIN 1910.16s, 8,220 kills, LV34, 172.19/185 HP, 9 scheduled bosses + final. One fracture collapsed, no guardian damage.
- safe: WIN 1891.56s, 6,387 kills, LV33, 185/185 HP, 10/10 bosses. Actual safe fork at 17.24s, 3/3 deposits caught guardian, 1,357.5 HP = 7.5%. Shelter not needed.
- risk: DEATH 2227.16s to ordinary troll slam, 4,037 kills, LV30. Actual risk fork at 14.2s, final phase II, 3/4 fractured, none caught guardian. Several old bosses accumulated; fourth deposit is not automatic victory. No campaign clear.

## Controlled final arena comparison
`CAVE_FINAL_FIXTURE=1` uses identical late-game LV36 legal upgrade selections after actual route-earned choice, retains ordinary active enemies, and starts the 30-minute clock. It is intentionally not a complete normal run. `paired-*.json`: all win, no damage from support (miss at 77.1 > radius76), supports optional. Earlier route-state fixtures (`fixture-*.json`): risk 905 damage with guardians 71.7 and 56.3 units away; safe 905 damage with guardian 62.6 and 49.6 units away, one shelter absorption. All player collapse hits avoided in these fixtures. Focused native test deliberately puts player and guardian in warning, proves fixed damage, cover, player lethal priority, one-use shelter, route gating and non-replay; it does not pretend to be a full playthrough.

`preview-helper.cjs` generates an isolated visual QA HTML after copying exact production index/assets into a preview directory. Never include generated qa-cave-geology.html in production packaging.

## Exact pre-change comparator
The original .24 tree was separately extracted and run through its unmodified balance-sim.cjs with the same Huntress ranks, seed, difficulty and policy flags, no route/lure steering. `base24.json`: WIN 1921.60 s, 8,243 kills, LV34, 185/185 HP, 535 gold, 9 of 10 bosses defeated (final killed; an old recurring boss survived). New no-route 1910.16s, 8,220 kills, LV34, 172.19 HP and same 535 gold. This one paired seed is a sanity comparison, not a population-wide balance claim.

Additional direct cover QA: 256 deterministic arena candidates searched for a physically free player point across solid cave geometry at 75.5 world units from a deposit (inside radius 76). With the native support actually collapsed, player HP did not change across that cover. Placement QA: 96 distinct Cave arenas, each naturally completed safe fork retained exactly 3 crystals + shelter, zero placement failures.
