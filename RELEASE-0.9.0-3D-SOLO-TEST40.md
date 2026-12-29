# GRIMBORN 0.9.0 — 3D SOLO TEST.40
- The Cathedral Silent Monk and Necropolis Sarcophagus Guard recurring bosses now have original, distinct three-phase art and 192 unique directional/action poses; 432 native states match the original renderer atlas exactly. Their footprint, attack logic and hostile statistics are unchanged.
- Boss corpses use the exact last actually rendered frame (orientation, phase, action, size and position); preserve Judge, Morbius and detached hand identity. Final-guardian seal cinematics capture the same boss pose offscreen without redrawing into the actual game canvas. The old fallback is kept for a boss that has not been rendered yet. 272 native death-event capture matches and 192 final-guardian seal capture matches, 16 fallback crops exact, submerged Patriarch checked.
- The current split bundle reconstructs exactly and native 4,896 art pose checks pass. No changes to damage, progression, multiplayer or the original branches. Physical iPhone not tested.

- 177/177 native regression suites, including the historic .29 targeting baseline, plus exact packaging, art and death continuity.
