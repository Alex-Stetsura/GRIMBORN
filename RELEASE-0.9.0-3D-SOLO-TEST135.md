# TEST.135 — безопасный выход с Каменной поступью

A controlled audit of the Abyss final Guardian's Judgment beam and perpendicular Echo found that the voluntary Stone vow's 16% walking penalty was missing from the geometry escape check. Lock now occurs 0.10 s earlier only for Stone, and the escape check uses the real vow movement multiplier. No extra damage immunity, speed buff, narrower beams, longer cast or reduced damage. Other vows and normal movement retain their existing timing.

Actual engine phase II/III casts, Necromancer and Cursed Knight, 22/60Hz, medium/far/edge placements, 0.28 s simulated response after aim commit, legal walking and 3-unit safety margin:
- Stone before: 480/928 safe, 448 did not meet the conservative safety criterion.
- Stone after: 928/928 safe.
- Normal after: 928/928 safe.
- Blocked/no legal cast setups excluded; results are controlled encounter geometry, not human win rates.
- Paired standing damage and total warning duration unchanged; 84 other Guardian signatures unchanged. Existing Guardian battle shifts and committed aim tests passed.

The historical cursed-vows.cjs victory fixture fails at the same line in TEST.134 baseline and this candidate (expects state over, actual play). The new test selects Stone via actual menu and starts a normal run, and checks its movement, unchanged penalty and actual attack resolution. No art, economy, controls or multiplayer changes; physical iPhone remains untested.
