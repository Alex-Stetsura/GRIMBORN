# GRIMBORN 0.9.0 · 3D SOLO TEST.25

## Cave: positional guardian arena

The Ancient Troll's actual attacks can crack a finite number of physical crystal supports. Each cracked support warns for 1.65 seconds, then collapses in a 76-unit circle. Both sides can be injured; armor, cover and invulnerability remain effective. Each landed collapse removes exactly 2.5% of the guardian's maximum HP, with no critical/multiplier/leech exploits. A completed risky Cave fork adds a fourth crystal (10% maximum possible), while the safe fork provides a single-use shelter intercepting one guardian special attack. Both are optional, not universal stat buffs. No other maps, expeditions, trials, map unlocks or ordinary wave rewards change. Death review identifies actual collapse and shelter defense.

## Art

Five additional original raster models: Ashas (40 poses), Arachnid/Leynaad (44 including dedicated spinneret release), Herald (40 poses), Hungry Ghoul (32), Stone Golem (32). All ten playable heroes now have independently painted raster motion/attack states. Existing art, display sizes and combat mechanics preserved. Ghoul contact visual follows native .28 timer; golem throw uses original locked initial angle rather than reflected endpoint, and existing warning/throw/recovery timing. Cave guardian artwork is not yet rebuilt.

## Evidence

Three full ordinary Cave Wanderer runs with active enemies, existing legal permanent strongSustain Huntress fixture (1,640 gold), regular in-run upgrade selection: baseline/no route won 31:50.16, 8,220 kills, 172.19/185HP; safe completed fork won 31:31.56, 6,387 kills, 185/185HP, three landed collapses = 7.5% guardian max HP; risk completed fork died at 37:07.16 to ordinary troll slam, three crystals triggered but no guardian within radius. Risk is not automatic victory. Late-phase controlled fixtures: finite 905 HP/5% on two catches, safe shelter intercepted one attack, comparison runs recorded separately. No fresh zero-upgrade completion claim. Exact logs in tests/cave-support-reports.

71 automated regression suites passed on final integrated source. Focused regression verifies actual guardian warning geometry, both-side damage, terrain cover, finite cap, true simultaneous lethal player loss, one awarded route consequence, no repeat, and 8-map/trial isolation. Controlled Chrome fixture visibly confirmed intact→warning→spent, 0.85s remaining warning, 452.5 guardian damage (2.5%) and 16.2 player damage after armor; native Arachnid/golem models rendered. Chrome fixture is not a full campaign run and no physical iPhone test. No multiplayer. MAIN/TEST2 untouched.

Paired pre-change .24 full-run comparison (same seed and permanent fixture): 32:01.60, 8,243 kills, LV34, 185/185 HP, 535 gold; post-change no-route result 31:50.16, 8,220 kills, LV34, 172.19 HP, same 535 gold, more old scheduled bosses defeated. One seeded comparison only; not a broad balance claim.
