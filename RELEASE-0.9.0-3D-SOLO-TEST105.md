# GRIMBORN 0.9.0 · 3D SOLO TEST.105 — Fortress ecology and late-map Foley

## Seventh ordinary enemy in the Ash Fortress — Чугунный жаровник
Original tall matte metal silhouette and separate forged weight. First concept rejected for similarity to the Swamp Broodkeeper. Revised independent source, compared with actual Forest and Cave at world scale before integration, followed by native actual Fortress render. 32 independent 192px directional body poses and one separately authored 128px forged weight, no upscaled or borrowed sprites. Character and weight retain established scene proportions and ground shadows; warning, release, recapture and death are distinct in the original engine. The chain is visibly attached; while the weight sweeps, the same native object travels along the warning, not a homing effect or damage circle.

Spawn starts at 210 seconds (4.5% roll after paired audit; two-parent maximum and one swing at once). Existing Fortress budget and reward count preserved. The warning tracks until the standard .48s lock; a real clear path leaving the dangerous sweep is mandatory. Collision-clipped actual chain path, maximum arc 2.4 radians, swept weight causes one hit, dash/invulnerability and terrain respected. No hit during the warning, no damage from the rendered chain itself, no attacks after death, freeze cancels active swing. Exact 5,700 non-target pool rolls against TEST.104 and no changes to any other boss/ordinary stats. Both 390×844 and 844×390 real native world views, actual off-camera caster with a visible weight draws once, no state mutation from render. 36-enemy mixed-crowd and actual walking escape at 22/60Hz. Bestiary and truthful death-source labels.

## Material-specific sound for all twelve newer ordinary enemies (45–56)
Previously these enemies fell back to old Forest wood and generic player-pain sounds. Now all twelve have six distinct organic cues: presence, real steps, warning, release, accepted hit and death. Material-specific wet shell, glass, steel, bone, wind and other existing Foley texture combinations; bounded voices and throttles, no new music, no gameplay RNG, no extra PCM atlas. Separate warning events for loot scavenger, brood and pendulum trigger sounds before release, not extra damage or attack animations. 72 distinct cue signatures tested, with existing first-two-map and other regional sounds preserved, mute and flood cap tested.

## Validation
Native selected-only 52-part art loader, failure/retry/stale cancellation; exact eight existing world scenes, 1,728 ordinary / 161 late / 96 Hungry boss source frame checks versus TEST.104, plus unchanged Swamp 48 native frames. Actual chain world render, regression, night maps, late species, gem field/ownership, death review, audio, and chariot native source/physical action tests passed. Actual Necropolis chariot 96 native poses and 64 broken-wheel variants retained; ordinary charioteer 32 native frames, 72 runtime states, 40 unaffected models, exact 22/60Hz actions. Existing first two maps are the visual foundation, no external-game assets. Physical iPhone/Safari testing still pending.


### Actual legal progression routes (paired, tuned before publication)
Six actual fixed-policy route trials, same map-five seed 12345678, each 16 real permanent UI purchases totaling 1,640 gold (four damage, regeneration, health, armor ranks each), no remaining gold. The visible-warning-aware auto-target and cover-aware movement policy is held constant within each comparison, with two different legal build approaches (default and sustain+recurring focus).

| Policy | Exact TEST.104 | Draft 6.5% | Final 4.5% |
|---|---|---|---|
| Sustain + recurring | died 1,876.16s, lv20, 3/10 bosses | died 2,174.36s, lv22, 4/10 | died 2,100.24s, lv22, 5/10 |
| Default | died 2,050s, lv28, 6/10 | died 1,308.84s, lv25, 5/7 | died 1,873.40s, lv27, 7/10 |

The 6.5% draft made the second route much worse, so the final rare roll was reduced to 4.5% on Fortress alone; still substantial new encounter variety without widening the spawn budget, no blanket player or enemy stat changes. Final candidate killed more bosses in both compared policies, survival times mixed versus baseline. All six routes ended in death from old recurring bosses, no proof of a winning build or general balance. Real native stationary/counterplay tests at 22/60Hz show fair physical hits and walking escape. The late map remains difficult. Actual counts and death source stored in CSV.

### Final visual and existing boss review
48 exact previously existing world/geometry states across eight maps, all detail levels and two orientations; 12 exact first-two-map renders, all 14 original props decoded. Chariot boss actual physical axle separation and recovery, phase III and single reward, 36 active ordinary enemies, actual 22/60Hz parity against old raster. Three real phase screenshots and architecture sheet produced from actual native engine; not an original concept or physical iPhone test.
