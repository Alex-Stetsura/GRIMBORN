# TEST1 · Nocturne 0.8.1 — Innate traits
Experimental solo-only update. No free progression, increased movement speed, extra healing, changes to equipment or save format. Campaign co-op intentionally excludes the experimental traits.
 
Each hero mitigates one eligible hit with a max-HP cap and cooldown (8–14 seconds). Warrior has 72% of Wanderer mitigation and Nightmare has 48%. The selection screen explains each trigger; combat HUD shows charge/cooldown and the death review distinguishes consumed protection from other defense.
 
- Barbarian: four nearby normal kills.
- Necromancer: eight normal kills.
- Huntress: dash near an enemy; 3s window.
- Morbius: actual lifesteal restoring 7% of max HP.
- Berserker: below 35% HP.
- Knight: frontal incoming hit.
- Witch: stationary for 1.2s or four distinct hex-struck enemies; 3s window.
- Ashas: five actual primary casts.
- Arachnid: web cast; 2.2s window.
- Herald: three normal enemies nearby.

Unique visual glyphs for each trait. QA fixture exercises the actual damage handler. Class trait unit tests, baseline engine parity with traits disabled, death report and isolated TEST1 save tests pass. Prior paired sample for the double-cast hero showed lower damage exposure but no victory change; no overall win-rate claim. Full campaign balance and real phone performance need further playtests.
