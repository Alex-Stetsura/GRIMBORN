# GRIMBORN 0.8.1 · TEST2 consolidated
Merge selected *published* TEST1 0.8.1 features onto the existing TEST2 0.7.2 source, not a branch overwrite. User requested promotion of published TEST1 features to TEST2 and then main excluding QA gold/unlocks.
 
- Native innate defenses for all ten heroes, tier multipliers and distinct effect/HUD labels.
- Chapter mastery ranks 9–64, separate land ranks, 75% carry of old class stat delta in later lands; first-land old curves, existing real rank and money unchanged.
- Three voluntary cursed vows with a bonus and drawback, ordinary run only and tracked victory.
- Elite enemies with two ranks, three affixes, distinct avoidable attacks and exclusive bounded trophy.
- Actual incoming damage ledger and death recap, including mitigation/true lethal source.
- Eight final guardian themed circles, relocation of living recurring bosses, entry open to regular enemy mobs. After +150 s aura grants nearby living recurring bosses +15% speed and +25% damage, including real special/archer attack, no stacking.
- Published Nocturne 0.8.0 visuals (art atlas for all heroes/mobs/bosses and weapon VFX, map textures/props, menu graphics) and dragon art. **The completely new photorealistic/painted 0.8.2 work remains a separate TEST1 experiment.**
- Existing public experimental co-op campaign has a separate clearly labelled menu link, existing arena remains. Co-op Site backend and network simulation not redeployed; separate service doesn't share solo save. New solo-only traits are not yet enabled in online co-op.
- Keyboard controls respect text/selection controls, pointer capture errors, system cancellation and blur; native TEST2 mobile joystick/button rearrangement retained.
 
Existing TEST2 economy, permanent stat curves, save key cb03/cb_settings, advanced Morbius six attacks/three phases and blood clue trails, elemental reactions, narrative consequences, 8 physical map forks, cinematic scenes and map/hero unlocks preserved. No production QA grants, no forced map unlocks, no test-save keys. QA stand still injects test values into an explicitly isolated in-memory iframe only. Standalone play.html generated from exact source using scripts/build-preview.cjs for reliable static delivery.
 
Validated full desktop/mobile regression, all five new system suites, all eight guardian arenas and aura impact checks, saved progression/migration incl. deliberately poisoned TEST1 keys ignored, economy, elemental, route, story/cinematics, Morbius, weapons, mobile input and native hero/mob/boss drawing tests. Human play balance/physical iPhone and new co-op campaign service remain unverified; no claim of phone FPS.
