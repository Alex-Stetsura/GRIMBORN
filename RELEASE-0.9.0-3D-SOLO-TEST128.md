# TEST.128 — Саркофажный страж: честное окно уклонения
The existing 90×50 tomb slab on map 7 (Necropolis) is now committed at 0.62 seconds remaining instead of 0.48. The solid ground warning and aim lock share the exact same condition. Total 1.08s warning, damage, geometry, cooldown, spawn, all other species and assets unchanged.

Actual engine controlled fixture, phone viewport 390×844, fresh Necromancer, ordinary walking from visible committed warning after 0.28s human reaction; enemy body offscreen. Paired TEST.127 / TEST.128 at 22 and 60Hz:
- 22Hz: stationary ~9.82 HP on both; walking 9.82 → 0 HP.
- 60Hz: stationary ~9.82 HP on both; walking 0 → 0 HP.
- Locked geometry stays locked; all other species tracking condition identical.
- 44 ordinary aim/casts, 46 out-of-range cancels, 392 terrain cells, 20 ordinary visual species, Necropolis royal retainers and full regression; 374 pinned native art references PASS.
No new art, no co-op, no other project changes. Controlled engine fixture is not a full campaign or physical iPhone test.
