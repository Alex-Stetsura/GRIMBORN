# TEST2 0.6.4 — cinematic dialogue direction
- All 20 existing story scenes (eight arrival, eight clear, first resurrection and three endings) use one in-engine animated stage with actor-specific camera tracking, actual hero sprites, seven narrative NPCs, chapter-specific scenery and a lower mobile dialogue panel. Each authored line reveals progressively at 58 characters/s; Next/Back/Skip remain available; reduced-motion mode swaps instantly.
- No separate mandatory cinematic pause for dialogues; the first final-guardian seal cinematic remains a separate presentation, then the dialogue starts. Real progress, economy, flags and campaign story are untouched.
- QA scene/hero/map selector in tests/playtest.html uses isolated QA state. Public normal save is untouched.
- Node VM tests: 20 scenes × 3 viewports, real 8 guardian finishes, campaign UI, release and regression passed. Optional native canvas: 32 story frames, 48 guardian frames. No physical iPhone test.
