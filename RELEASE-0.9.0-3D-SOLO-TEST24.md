# GRIMBORN 0.9.0 · 3D SOLO TEST.24

## Major feature: optional Forest Expedition — Погребальный огонь

A standalone short objective-led solo run accessible from the Forest dashboard, with twelve-minute limit. Find the extinguished watchfire; defend the circle for 42 contested seconds or hunt the lost guard. Return to the starting camp and withdraw, or risk the entire reward by hunting the stronger captain and then extracting alive. Existing combat, hero progression, terrain, and equipment remain in use. No normal campaign gates, guardian seals, relic rewards, timed wave payouts or soul cache are granted by this mode. Death, timeout and abandoning the expedition grant no reward. Settlement is guarded against repeat awards. Wanderer award 25–40; optional captain adds 45 (higher tiers documented in source), lower than the normal campaign's full-win gold per hour in sampled legal-input runs.

## Art

Original Witch (40 raster poses), Village undead type 10 (32), unchanged runtime scale. Undead strike/recovery now visually corresponds to the existing .28 contact timer without fabricated warnings or changes to damage/AI. Other native sprite states independently pixel-compared before integration.

## QA

59 regression suites recorded in `tests/3d-solo-r24-regressions.txt`; includes 1024×768 and 390×844 expedition UI logic, normal mode, failure, pause, multiple settlements and persistence. Four full automated actual engine routes with active enemies and legal movement, no modified combat stats, recorded in `tests/expedition-reports/`. Defence Barbarian 162.08s/209 kills/25 gold; Huntress 193.36s/247 kills/25 gold; defence and captain 472.68s/785 kills/70 gold; hunt and captain 581.08s/1013 kills/85 gold. Full normal Wanderer clear nominal 378/30 minutes, which is higher gold/hour than all four expedition samples. Chrome controlled fixture verified native menu/start/objective prompt/defend/return choice/result, 25 gold once with campaign still uncleared, and Witch/undead actual contact 0.28s. This is not a full browser route or physical-phone test. No multiplayer. Main and TEST2 unaffected.
