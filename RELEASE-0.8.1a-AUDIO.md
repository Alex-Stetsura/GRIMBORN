# 0.8.1a Audio transport recovery
Reported title and cinematic sound worked, but in-run sound was silent on iOS. Preserve all existing music and sound materials; no new composition or alteration to pitches, samples, balance, volume preference, or effects.
- A trusted tap that closes a paused story is now allowed to prime the already-existing audio context before resume, even when the music/sfx transport itself is paused. Priming doesn't start sound while reading the dialogue.
- Restore saved effects gain on actual context recovery, existing track/bus resume, and re-arm exactly one beat timer.
- If the real gameplay state returns but transport missed its resume signal, reconcile once; explicit mute remains respected.
- Stub WebKit interrupted context and paused-story tap, real game story progression/cinematics, existing audio, music transport and full regression all pass. Physical iOS not available for verification; confirmation from phone tester needed.
