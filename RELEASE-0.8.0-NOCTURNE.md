# GRIMBORN 0.8.0 — Nocturne / TEST1 experimental visual overhaul

This is a visual-only experimental build from TEST1 c9a3113508d45d73eafb5628b660304563877976. MAIN, TEST2 and the public co-op Site are not updated by this release. Existing TEST1 experimental/QA progression, co-op adapter and gameplay are retained; future balance changes are separate.

- 10 playable heroes, 80px original native Canvas art: distinct front/back/profiles, six walk frames, four attack stages, same live sprites in hero icons; creature/spider anatomy, faces, weapons and costumes.
- 39 ordinary registered enemy IDs, 80px art: 4 directions, gait/flight, windup/attack, species-specific anatomy/cloth/steel/stone and death animations. Old combat cues remain exact.
- 49 distinct boss profiles including all 8 final Guardians, 112px art, three phases, pose/direction, walk/flight/levitation, detached hand and deaths; warning geometry preserved. 
- Eight repainted deterministic terrains, 34 physical landmark looks, scenery material depth, route/collision geometry unchanged; chunk prewarm and LRU. 
- Eighteen weapon effect families, 36 inventory icon assets, 72 native dragon poses across six original footprint sizes; no damage/radius/cooldown changes.
- Original illustrated title art and distinct chapter thumbnails compressed as WebP, new cohesive Ash & Iron mobile UI. Music assets unmodified.
- Bounded independent sprite caches, menu idle prewarming of near-term art, low detail uses fewer gait states, static gradients instead of HUD backdrop blur. Native Canvas benchmarks are not real-phone FPS.
- 44 recorded independent balance runs and an hourly isolated campaign runner in tests; no unsupported blanket regen/speed adjustments.

QA: original engine deterministic traces, actual mobile-size VM entry points, native Canvas model/pose and all-map render tests. Corrected stale TEST1 regression to check the QA save key and unchanged normal save. Physical iPhone performance and subjective art approval remain pending.
