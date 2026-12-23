# GRIMBORN test2

## Baseline
The starting revision is `736fbbcfed8a3a31a6cd349431b937b2d82cb61d` (main).
This branch does not change main or the existing Pages deployment. The existing
save keys `cb03` and `cb_settings`, hero stats, upgrade formulas, map coordinates,
enemy schedules, timing, loot, and art code are retained.

## Existing features
- Main menu, character selection (barbarian, necromancer, hunter and unlockable
  Morbius), three difficulties, three maps, permanent hunter skill branches.
- Store, achievements, bestiary, world map, gold and permanent progression,
  purse, soul stone retrieval, Midas, clock and Morbius scroll.
- Keyboard and pointer/touch movement, dash, automatic attacks, pause/resume,
  HUD, level-up selections, end-of-run victory/death and save/load.
- Enemies: skeleton, ghost, demon, fallen knight, ranged raider, shield guardian;
  recurring martyr bosses and the three-phase hidden Morbius encounter.
- Weapons: melee/basic ranged, fire, lightning, blades, multishot and four
  evolutions; spear, poison, ice, gust, dragon; lifesteal, crits, reflect, dodge,
  invulnerability and resurrection. Portal, altar, XP, gold and enemy shield.
- Pixel sprite animation, corpse/stain effects, procedural terrain, light/fog,
  particles, screen shake, quality settings and procedural sound/music.

## Modules
These are explicit ordered classic JS files (not a bundler or ES module migration),
so the existing HTML onclick handlers and save format still work.
- `state.js`: game state, canvas setup, save/load, static data.
- `engine.js`: single animation-frame loop, simulation scheduling and HUD.
- `player.js`, `input.js`: player initialization, movement, dash and controls.
- `enemy-config.js`, `enemies.js`: enemy definitions, spawn and movement.
- `bosses.js`: boss behavior registry and Morbius encounter.
- `weapons.js`: default attacks, blade collisions, weapon/cooldown registry.
- `combat.js`: hit, targeting, particles, projectile collision and poison.
- `world.js`: portal interaction; `ui.js`: menus and progression.
- `renderer.js`, `animation.js`, `graphics.js`, `terrain.js`: rendering,
  animation state, dark-pixel graphics pack and cached terrain.
- `events.js`: synchronous subscriptions plus selectable graphics packs.
- `performance.js`: capped reusable effect/projectile objects, ordered
  spatial index, bounded deterministic tile geometry cache.
- `audio.js`, `settings.js`: audio and user settings.

## Rendering and extension contracts
Core calls emit `run:beforeStart`, `player:shoot`, and `enemy:death`.
Graphics listens without replacing gameplay functions. Actor and world overlays
are explicit rendering calls through GraphicsPacks; no reassignment of
world/hit/shoot/start/actor. The third hit argument now reaches the SFX function.

- Register new enemies with `EnemyTypes.register(8, {stats: t => [hp,speed,damage], spawnChance: 0.02, minTime: 60, init(e,ctx){...}, move(e,dt,n,vx,vy){...}, sprite(frame,attack){...}})`.
  New IDs must be unique integers >= 8. Omit optional hooks for defaults.
  No additional enemy is enabled in test2.
- Register additional boss behavior using `BossTypes.register("new-boss",(e,dt,n)=>{...})` and an enemy definition with
  `boss:true, bossKind:"new-boss", bossName:"...", init(e,ctx){...}, drawBoss(e,x,y){...}`.
  The existing recurring spawn scheduler can then select it. Boss-specific stats can
  be adjusted in init; existing boss scaling is unchanged.
- `registerWeapon("newWeapon",{initialLevel:0,targetRequired:true, fire(target){...}, upgrade:{name:"...",description:"..."}, maxLevel:5,onHit(b,e){...},drawProjectile(b,x,y){...}})`.
  Fire must set its own cooldown (`p.newWeaponCD`); use `addShot` with a unique
  kind and hitTargets array. The engine initializes the level/cooldown, updates
  them, and optionally adds an upgrade choice.
- Register a new graphics pack via `GraphicsPacks.register("pack",{actor,world,deathSprite})`, then `GraphicsPacks.select("pack")`.
  Omit actor for the original fallback. Death sprite is optional.
  Keep visuals separate from simulation; do not mutate gameplay state in rendering.

## Performance
- One animation-frame loop (FPS counter updates inside it).
- Squared-distance nearest-target scan; grid for projectile collisions retains
  original enemy array ordering, including tie cases and piercing.
- Pool expired particle, player-projectile and enemy-projectile objects; reset
  fields before reuse. No reuse of enemy objects (projectiles reference enemies).
- Existing sprite cache kept; terrain chunk cache uses LRU, static world tile
  positions are cached with a bounded 2,048-entry limit.
- No promises of improved real-device FPS without measurement.

## Verification
```sh
node tests/regression.cjs
# For exact behavior comparison, provide the original checkout (without modifications):
GRIMBORN_BASELINE=/path/to/baseline node tests/regression.cjs
```
The test runs the actual scripts in a deterministic VM with DOM, storage, and
canvas stubs. It checks menus, keyboard/touch handlers, dash, pause, map, save
data including unknown fields, portal/Morbius, event/sound routing, pooling,
extension hooks, and all four hero builds for 63 seconds against baseline.
Canvas draw command sequence is also compared for all four heroes.
This is not a real browser or physical iPhone test. Mobile viewport logic is
tested at 390×844; physical phone FPS remains to be measured.

Main Pages was smoke-tested in cloud Chromium at 60 FPS in a short run
(not a benchmark, no physical phone). For fair phone comparison, start the
same hero, map, difficulty and quality, enable FPS in settings, record
early-run and 100+ enemy values without changing saved progression.
