# GRIMBORN 0.8.6 — TEST1, Forest art milestone
Base ec79b9e7af4ade09e5ae462ca50b2b24607a90e0 (0.8.5).
- New illustrated directional/state poses for scheduled forest bosses Abbot, Ash Executioner, Fallen Marshal, Crimson Archer, Seal Mage (60 frames). All six recurring types and Ancient guardian now have raster art. Optional Morbius duel combat boss art and unscheduled type4 unchanged.
- Necromancer, Morbius and Herald receive 36 illustrated directional/action poses, plus realistic bat wing animations. Same hero abilities and HUD icons from actual art.
- Dragon, grave chain and ravens: 32 illustrated FX poses; unchanged damage, targets, timing and evolution.
- Realistic campfire, graves, altars, cache, portal, obelisk, refugees, Morbius arena/scene and blood trail; new asset pass restricted to map 1 and depth visual mode. Collision and terrain geometry unchanged.
- Skip mathematically zero-alpha overlays while building a terrain chunk: 48 paired raster comparisons exactly identical; 19.55% sampled overlays entirely transparent. Native benchmark reports mixed wall-clock improvements, not physical iPhone FPS. See QA/README-FOREST-PERFORMANCE.md.
- QA profile/reset markers unchanged; main/Test2 unaffected. No new audio or mechanics. This is a staged visual update, not final art direction approval.
Comparison tests accept optional path to unpacked predecessor 0.8.5 as first argument; default is sibling grimborn-105-cave-mobs-stage in development.
