# GRIMBORN 0.6.2

Stable TEST2 release and MAIN promotion, including the approved dragon from TEST1.

- Independent rank 1–5 dragon sprites (12, 15, 19, 24 and 29 px), plus 44 px evolved Soul-Eater; separate wing and attack poses in a bounded 72-frame cache.
- Rank-dependent projectile damage/cooldown retained. Rank 5 + Execution rank 3 enables original five-evolution cap; the evolved dragon now dives out, visibly warns and ignites a target area, damaging up to five vulnerable enemies before returning. Solid terrain, shield/ghost defenses, and the previous damage-budget ceiling remain respected.
- All existing TEST2 0.6.1 changes and standard saves retained, including 20 optional archetypes. TEST1 QA cash/maps, mastery, elites, vows, final-arena experiments and online prototype were not imported.
- Normal storage keys remain cb03 and cb_settings. The playtest stand uses isolated in-memory save data.

Verification: short automated suite (including progression, save safety, basic and evolved dragon attacks, full renderer regression, and local legacy co-op) and actual Canvas2D dragon sprite test passed. Physical mobile and online multiplayer testing not claimed.
