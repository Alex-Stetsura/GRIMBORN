# GRIMBORN 0.9.0 · 3D SOLO TEST.97

## Counterplay for late recurring bosses
- Necropolis bone chariot now commits to an actual covered-path charge when the player keeps retreating; Abyss knight uses two real steps, Abyss eye uses a long, cover-clipped gaze. All three are repeatable with cooldown/recovery and share the existing exclusive transformation reservation. No tracking after lock. Other normal attacks and the unique one-off turns remain intact.
- Native range audit in 60 distance/phase combinations found 12 stationary out-of-reach casts in TEST.96; after range gates one deliberately safe knight gap remains. In actual straight retreat at 22 and 60 Hz the chariot and knight close the gap from ~261/267 to ~29/46 world units; a straight run into the eye's committed line can take a hit. A lateral escape remains possible with 36 active ordinary enemies. Pause and phase/death cleanup preserve committed semantics. No changes to damage, speed, HP, gold or rewards.

## Optional recurring-boss primary focus
- Existing pause/Arsenal target preference can prioritize the nearest visible, legally reachable recurring boss. Default remains nearest enemy. Protected bosses, cover and range respect native rules. A closer mob still physically intercepts a projectile; secondary weapons are unchanged, and the final Guardian preference stays separate. The HUD marks the actual selected recurring target, and the preference is cleared between runs.
- Native test exercised 30 actual primary hits across ten heroes and three viewports: range, visibility, cover, interception, nearest boss and default/secondary behavior preserved. Original Guardian primary-focus regression passed as well. A small contextual Arsenal hint on maps 7–8 explains why choosing a legal evolution goal can help; no free ranks, weapons or auto-selection.

Engine tests are deterministic native-JS fixtures, not a physical iPhone test. No co-op or other project edits. Full paired route and portable build checks are separate from these targeted proofs.
