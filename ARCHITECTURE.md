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

## test2 — directional combat and animation release
This release intentionally changes auto-attack direction and boss behavior. Direct
hero attacks and cast projectiles follow the movement vector, keeping the last
nonzero heading; the lightning chain starts in the forward cone, while orbiting
blades, radial gust and dragon companion keep their area/companion roles.
All four heroes have direction-specific cached pixel walk and attack cycles.
Monsters have their own animations and six recurring boss archetypes alternate
by wave, with three health phases and locked geometry telegraphs. Morbius
has separate fixed-direction warnings and attacks. Sound uses species/weapon
presets, movement cadence and bounded voice load; SFX can be muted independently
of music. Map purchase unlocks the route-tracking HUD and full atlas.
The normal save format remains unchanged.

For the current release, `node tests/regression.cjs` verifies directional
projectiles, melee, basic movement, save compatibility and the live map.
Intentional changes are not expected to match the old exact combat trace.
Additional repeatable isolated tests:
```sh
node tests/audio.cjs
node tests/bosses.cjs
node tests/visuals.cjs
```
The browser-only development stand at `tests/playtest.html` loads the real
entry point into a separate frame with in-memory fixture storage. It includes
hero, mob, boss/phase and map scenes; it cannot change the standard game save.

## test2 — combat effects release
All effects only observe gameplay events. Enemy attacks and actual successful
damage have separate cues. Enemy projectiles carry species/launch metadata through
their object pool, so hits remain identifiable even after the attacker dies.
Weapon casts carry the actual origin, angle, kind and evolution; hit events carry
the confirmed impact coordinates. Distinct creature death choreography, attack
and hit visuals, separate sound signatures, and a cached 24 px dragon companion
have been implemented. Weapon sprites and blast arcs now express their real
mechanics; the effect/voice queues are bounded for mobile. No balance formulas
or damage decisions were changed. Four previously measured seed-1 full
30-minute control games (one per hero) matched all original outcome, combat,
upgrade choice, damage and minute statistics exactly.

`node tests/enemy-effects.cjs`, `node tests/weapon-visuals.cjs` and
`node tests/audio.cjs` test the visual/sound signatures and queue bounds.
The isolated playtest stand now also offers individual weapon and death scenes
without reading/writing a normal save.

## test2 — automatic targeting restored
The joystick controls only movement; auto-targeting scans the full radius for
an available enemy, preferring vulnerable targets. The melee radius is checked
separately, and area attacks only trigger within their effective radius. The
actual cast direction is sent with `player:shoot`; directional attack art faces
the target during the attack and movement art returns to the joystick direction.
The dragon selects targets independently and casts from its actual position.
All graphical effects remain event-driven. The purchased map is displayed only
in pause, with its route tracked throughout the run. Save compatibility is
unchanged. See BALANCE.md for the subsequent auto-target calibration.

## test2 0.4.0 — Dark Atlas, class trees and expanded arsenal

- `state.js` adds independent, validated `save.classRanks` trees for the Barbarian,
  Necromancer and Morbius. The legacy `save.ranger` tree and other save keys are
  migrated without discarding unknown fields. Class nodes apply at `start()`;
  locked Morbius cannot buy ranks before being unlocked. In-run upgrades are not
  persisted across runs.
- `weapons.js` registers six additional weapon definitions (chakram, rune mine,
  hammer, vortex, bone shield and void beam) and six run passives. Eleven new
  `weaponSynergies` entries define max-level prerequisites and the necessary
  passive rank, actual evolved behavior and visual/audio identity. Four earlier
  evolutions remain compatible. `getRunUpgradeOptions`/`rollRunUpgradeChoices`
  offer three distinct legal options, prioritize acquired weapons, and regularly
  offer defensive or matching passive choices. The arsenal shows prerequisites.
- `bosses.js` gives each archetype an independent timed choreography. Warning
  and active hit zones share world-space geometry and activation time; one cast
  cannot damage the hero twice. Phases are clearly announced; the player has an
  actual dodge window. The Morbius duel retains its distinct dash, fan and vortex.
- `graphics.js` and `terrain.js` implement the Dark Atlas pixel pack: 48px
  directional hero/mob sprites, 64px recurring boss sprites, cached flapping bat
  projectiles, and three deterministic biome chunk palettes (dark forest, cold
  stone ruins, charcoal ashlands). Caches are bounded by quality setting; scenery
  remains cosmetic, with contrast reserved for actors and attack telegraphs.
- Difficulty profiles are centralized in `src/enemies.js`; independent enemy
  pace fixed by species at every tier/time/map/player upgrade, spawn ramps, defense/health recovery, experience and boss scaling are
  tier-specific. Permanent upgrades are verified separate from difficulty.
  The balance simulator records legal offers/picks, damage, HP and boss timing
  for mobile-sized no-rank runs; it is not a physical-device benchmark.

The isolated `tests/playtest.html` stand now has all three maps, all difficulties,
class-tree preview, individual weapons, evolution previews and a synergy test
that shows the real level-up selection at max weapon + required passive. It
never uses the normal save. Run the existing regression suite plus:

```sh
node tests/progression.cjs
node tests/weapons.cjs
node tests/art-atlas.cjs
node tests/dash-visuals.cjs
```

### Подвижные противники без глобального ускорения

`enemySpawnDistance` places enemies beyond the projected viewport along the
chosen ray. Ordinary offscreen recycling clears guardian references; it never
grants XP, gold, kills or death effects. `EnemyTypes` gives ordinary ghosts a
limited pursuit lunge with a locked endpoint, wind-up and cooldown; collision
uses the swept path, the renderer draws that same corridor, and the audio cue
announces warning and movement distinctly. The boss ghost does not inherit
this behavior. The fixed base movement table and the player's upgrades remain
independent. `tests/regression.cjs` exercises fastest-class straight pursuit and
sidestep escape; the isolated stand has a dedicated ghost pursuit scene.

## 0.4.1 — фиксированные волны, формации и проклятые дары

`activeBosses()` derives living bosses instead of relying on the latest boss
pointer. Waves are scheduled by absolute run time, while the compatibility
pointer refers to a surviving boss only. Each boss record in the balance
simulator is keyed by its actual object. The Morbius encounter suspends and
restores normal boss objects/HP rather than destroying them, and keeps its
isolated arena.

Ordinary ranged mobs use a population-aware cap, local projected-screen
spacing and individual firing cooldowns. Ordinary melee uses stable flank
lanes and a bounded local spatial grid to surround the player without
increasing speed. Ghost intangibility blocks both the damage path and the
projectile collision/status path; it expires independently of movement.
The directional boss atlas maps actual movement or locked attack direction
to distinct cached sprites and locomotion frames.

`cursed-gifts.js` stores run-local boss souls and accepted gift counts. Souls
are created only for actual boss death events, the menu opens on proximity,
consumes the exact soul once, and pauses for an explicit accept/refuse choice.
The rest of the systems continue to share the same simulation loop. The
balance driver supports `BALANCE_GIFTS=accept` for optional gift-seeking tests;
default declines gifts to compare base balance fairly. Huntress progression
keeps the legacy ranger ranks and formulas while exposing unique branch names.

## 0.4.2 test2 — rare encounters

`random-encounters.js` owns the one-shot per-run probability (3%), the 20-entry immutable registry, event-local NPC and enemy lifecycles, objective progress, choices and validated rewards. It consumes no combat RNG in browsers (Web Crypto, independent from combat RNG) and adds no timers or second game loop. Event buffs are evaluated at damage/XP application, never by multiplying/dividing the same permanent stat on expiry. Event-assigned enemies are identified by encounter ID, and XP/level/cursed-gift menus keep priority. All event state is reset at new-run start. Objective markers are available only in the bought pause map.

`encounter-visuals.js` renders separate pixel props and NPCs, quest markers, motion, arena borders and elite telegraphs. The normal game uses one event roll; the isolated playtest stand can force any of the twenty events. The base balance driver deliberately disables rare encounters, so earlier calibration remains comparable.

## 0.4.3 — design for solo and future cooperative gameplay

New mechanics should have an authority-owned simulation step, deterministic world/configuration inputs and explicit entity ownership rather than browser-only timers or input side effects. Keep visual/audio cues as consumers of gameplay state and events; authoritative rewards and damage must be idempotent. Local input and UI may differ between solo and coop (e.g. upgrades cannot pause other participants in a future room). Preserve solo mode and existing saves.

`encounter-rules.js` is a pure, portable rules contract: a host can supply difficulty, stable party size and participant snapshots. Its profile scales count, elite HP, active cap and objective HP; hazard targets are stable-ordered by participant ID. The current solo adapter uses only one hero; no multiplayer connection, shared reward dispatch or replication is claimed. The event warning uses simulation clock and a locked world-space circle; it hits at most once and respects ordinary damage rules. Party sizes 1–4 and one-hit/dodge behavior are tested. Future authoritative multiplayer must bind participant damage to the correct owner, implement shared objective state, vote/dialogue policy and team reward distribution.

## 0.4.4 test2 — per-player ultimates and physical level geometry

`hero-ultimates.js` uses the existing persistent scroll entitlement, per-run/player charge and explicit kill owner on combat death. The ability is simulated on the engine clock, not frame timers; effects generated by an ultimate carry its owner and don't credit another charge. `ultimate-visuals.js` and audio event consumers only read simulation state/cues. This keeps future multiplayer owner attribution and replicated ability state separable from the current input and renderer.

`location-geometry.js` yields deterministic sparse themed geometry from map ID and world coordinates, not render RNG. Swept collision, local detours, clear spawn/arena sites and bounded geometry cache share the same world data as `location-visuals.js`. Physics functions receive an explicit entity and movement budget so a host can reuse them for additional participants. No online transport is implemented.

## 0.4.5 test2 — final guardians, permanent relic slot, individual evolution cap

`guardian-rules.js` contains pure profiles and deterministic locked attack-zone patterns with party-size inputs. The solo adapter `guardians.js` spawns the final encounter at 1800 simulation seconds, records actual boss death once and persists the unlocked relic; victory is gated by this death. A single persistent equipped relic is snapshotted at start and its effect/charges are run-local. The final guardian cannot enter the ordinary boss-gift reward path. New final guardian and relic visuals consume state and events without running simulation.

All 15 evolutions now share a per-player weak-map ledger, capped at five, installed on a new run player. Guarded monotonic flags and one centralized evolution eligibility/activation path cover old and newer mechanics. Stale menu choices are checked on selection; the progression menu and arsenal reflect the same ledger. A future host must validate and retain each participant's ledger independently. The balance driver supports final-boss completion, a bounded 40-minute timeout, optional scroll and visible-obstacle-aware movement.

## 0.4.6 — режим испытаний и тематические карты
- Испытания: независимый от обычных редких событий Nightmare-маркер; босс Судья Обетов и постоянный ключ. Сохраняются только флаг открытия и награды по ID персонажа. Активный обет принадлежит игроку, не сохраняется между забегами; новый забег начинается с 0:00, минимальная сложность Воин. Запись прогресса через реальные события рывка/смерти, без отдельного цикла. Для кооператива хранить такой ledger по ID игрока; решение о награде делает будущий сервер после проверки результатов.
- Названия второй/третьей карты и финальные хранители теперь Пещера и Кровавая деревня. Идентификаторы сохранений forest, ashlands, ruinsClears и реликвий сохранены; старые разблокировки действуют. Слизни создают ограниченный пул кислотных зон; оторванная рука — самостоятельный противник, обе смерти требуются для победы в деревне.
- Новый экран входа и главное меню отделены от игровых состояний; оригинальная SVG-иллюстрация и CSS-анимации не добавляют второй игровой цикл. Аудиосистема имеет отдельный режим menu, активируемый жестом пользователя.
- RunAnalytics — наблюдатель событий реального нанесённого/полученного урона, боссов и действий; хранит агрегаты по ownerId, поминутные бакеты, финальный неизменяемый снимок. Не влияет на боевые формулы или сохранения.
- 0.4.7: run-intro.js вводит краткое состояние intro, которое использует тот же requestAnimationFrame, но не вызывает симуляцию или игровой таймер. RunAnalytics стартует в момент перехода intro → play. Событие run:intro несёт точку общего костра и ownerIds, будущему хосту остаётся управлять переходом игроков.
- 0.4.8: SustainBalance хранит отдельные параметры временного лечения/мобильности по сложности, ранг текущего забега отделён от постоянных характеристик. Урон фиксирует время ранения. Кооперативный хост сможет рассчитывать sustain отдельно для каждого player/owner; сетевой режим пока не реализован.
- AI: фиксированный угол выделенного сектора в мире, распределение спауна по восьми секторам, ограниченное упреждение, нормализованное разделение боссов. Флаг enemyFlies отделяет перемещение над препятствиями от projectile/контактных проверок. Геометрия и обход сохраняют детерминированную траекторию и фиксированные базовые скорости.

## Будущая метапрогрессия (идея Саня/Данилка, не реализована)
Карта должна быть новым этапом развития, а не прыжком героя в соседнюю область с прежним максимальным билдом. Предложенная ступенчатая система — на первой карте ранги 1–8, на второй 9–16; полный набор первого этапа даёт лишь стартовое преимущество на втором. Новые противники требуют вновь учиться играть. Точные пороги, цены, кривые урона/HP и условия разблокировки ещё предстоит определить. В 0.4.9 текущие ранги и условия открытия карт сохранены по просьбе пользователя.
- 0.4.9: cave-enemies.js — конфиги новых видов, выбор только в пещерном пуле, телеграфы с действительными фиксированными путями, capped world hazards, отдельные событийные аудио/визуальные эффекты. Грибной шаман хранит locked ally identity, authoritative enemy:heal с actual amount. В будущем на каждой карте свой редкий support archetype (лес: оберег; пещера: лечение). Квестовое развитие по картам не реализовано.

## 0.4.10 — справочники и аудио
`menu-icons.js` даёт неизменяемые SVG для героев, оружия и пассивок; UI использует те же id, что и логика выбора. `grimoires.js` формирует страницы из таблиц эволюций, профилей боссов, даров и реликвий; владение двумя справочниками сохраняется в обычном save и не влияет на состояние игрока или баланс. `audio.js` хранит 15 авторских процедурных партитур и отдельную тему лобби; границы партитур берутся из симуляционного `time`, а генерация нот идёт по аудиочасам. События боссов добавляют слой текущей композиции, не меняя номер трека. Политика браузера требует жест для разблокировки аудио; на заставке отдельная кнопка. Сетевой режим пока не реализован; справочники принадлежат профилю, партитура следует общим часам забега.

## 0.4.11 — атмосфера и точные портреты
`WeatherState` выбирает один неизменяемый seeded план погоды и времени суток на забег; `sample(plan,time)` чистая функция симуляционного времени. Отдельный seed не расходует игровой RNG; для будущего кооператива хост может передать seed всем участникам. Дождь/туман ограничены графическими настройками, не влияют на игровые статы; наземный атмосферный слой рисуется под боем, капли и туман — после освещения и до боевых эффектов. Пещера сохраняет прежнее освещение. QA позволяет демонстрировать атмосферу отдельно от обычной вероятности. `MenuIcons.hero` напрямую сериализует `GraphicsPacks.heroSprite(id,0,0,-1)` и кэширует по идентичности canvas, следуя активному пакету графики; иконки не дублируют дизайн моделей.

## TEST2 0.4.12 — Friends Edition
Hero IDs 7–9 define independent permanent class trees and always-unlocked heroes. Ashas carries paired projectiles from both lateral hand origins; Leinaid has arc melee and a circular web salvo, Chapaevsk circular echo (LOS). Each new attack has an independent event kind, and the same dynamics flow through analytics, visuals, sound and the existing 100-kill ultimate charge. Real game sprite frames are reused by the UI. These definitions are available in T2; all regular progression and saved ranks use the existing cb03/cb_settings keys. The normal game starts with zero gold and locked extra maps. The QA stand has an isolated in-memory save and a dedicated real-attack preview with durable targets.

Арахнид (`hero=8`, сохранён внутренний progression key `leinad`) получает дополнительный native cast `leinadWeb`: ограниченный радиальный пул из восьми shot-объектов, точная swept геометрия, общий hit ledger на залп, одна non-stacking отметка webSlowUntil, отдельные подтверждённые события audio/visual и analytics. ID 7/8/9 и ключи рангов не менялись при переходе к классам Заклинатель, Арахнид, Глашатай.

## TEST2 0.4.13 — mobile audio lifecycle
Web Audio reattempts unlocking synchronously on real touch/pointer release and click, including when a prior autoplay resume is pending. A silent one-frame source unlocks WebKit without altering music/effect settings. AudioContext interruption clears the stale beat scheduler; recovery restarts the current theme with one timer. New runs cancel old bus gain ramps. Music bus gain is increased from 0.62 to 1.15 for clearer phone playback with unchanged user master volume; gameplay clock and all fifteen themes are unchanged.

## TEST2 0.4.14 — organic combat audio
A single reusable PCM sound bank models fourteen distinct material responses rather than pitched glissandi; bounded voice load, existing per-event cooldowns, no gameplay RNG, no extra network assets. Foley and mystical resonance retain unique cast/hit/evolution signatures; Web Audio activation and the score unchanged.

## TEST2 0.5.0 — восьмиглавная сюжетная кампания
- `campaign-progress.js` — статические данные восьми земель и монотонный реестр открытий/побед на старом ключе `cb03`. Старые лес/пещера/деревня и их покупки совместимы; новые главы требуют победы над хранителем предыдущей + отдельной покупки. QA-стенд инъецирует только память, не основной save. Новая глава не меняет постоянные ранги или цены классов.
- `story.js` — восемь сюжетных глав, авторские диалоги, летопись, три устойчивых финальных решения. `story-ui.js` — адаптер показа с паузой только локального solo и сохранением открытых сцен отдельно от боевой меты; owner-scoped events для будущего кооператива. Выбор финала не лишает повторных забегов.
- `night-rules.js`, `night-enemies.js` — пять тематических наборов ID21–40, редкий support на каждой земле, собственные предупреждения, траектории, поля и фазовые атаки хранителей. Дополнительные поля ограничены по числу и времени. Пять новых реликвий; старые три остаются совместимыми. Детерминированная геометрия и отдельный `night-visuals.js` с кадровыми кэшами.
- Погребальная стая, Цепи заточения и Вечное бдение расширяют систему эволюций, не меняя общий лимит 5. Отдельные атаки, owner/analytics provenance и узкие интеграции с общим движком.
- `run-shop.js` — три постоянных разрешения на ограниченные одноразовые в забеге утилиты: обновление вариантов строя, колокол сбора уже выпавшего опыта, фляга с ограниченным лечением по сложности. Не обходят обеты; состояние заряда принадлежит игроку, не переносится в новый забег.
- `coop.html`/GB1 — отдельная лаборатория транспорта WebRTC, ручные коды, хост-авторитет перемещения на общей сцене, ограниченные валидируемые пакеты. Не подключена к боевой симуляции или сохранениям. См. COOP-PROTOCOL.md; настоящий кооперативный бой и мобильный LAN/NAT тест остаются последующими этапами.
- `visual-polish.js`: один кешированный экранный слой на размер/биом, лёгкая локальная корректировка ambient, ограниченная экраном графика кристаллов, искр и чисел урона; низкая графика/lighting off сохраняют упрощённые пути. Код не потребляет RNG и не меняет симуляцию.

## TEST2 0.5.1
- Адресная компенсация слабых классов (Ведьма, Заклинатель, Арахнид) только на сложности Странник: +0.18 HP/s базовой регенерации, явно отображается в меню. 6 пар одинаковых seed показали уменьшение потерь здоровья/увеличение времени выживания; число побед не выросло. Средний и высокий уровни, другие герои и скорости неизменны.
- GB1: отсутствие пригодного LAN ICE-кандидата диагностируется до выдачи кода или принятия legacy-кода; раздельные дедлайны ручного обмена и действительной попытки связи. При реальном облачном тесте 0.5.0 оба SDP не имели кандидатов, поэтому соединение двух физических устройств остаётся непроверенным.

## TEST2 0.6.0 — optional replayability and shared test arena
- Side quests: data-driven side-quest-rules, independent run-local discovered sites, voluntary local UI, owner-scoped actual enemy deaths and exact one-shot rewards. Independent of old rare event RNG and no challenge/guardian interference. A quest mini-boss uses a registered BossTypes adapter and tagged enemies rather than pretending to be a scheduled wave. Site positions deterministic; no persistence rewards that unlock maps.
- Expanded challenges: four new deadlines/owner-scoped objectives, final guardian eligibility, grant-once collection seals and two single-slot relics; no alteration to old hero rewards.
- LightAtlas: one 128x128 alpha mask and bounded LRU colour textures, max 33 textures plus the existing 55-light pool; draw scaled gradients instead of constructing two per light per frame. Low/medium caps and lighting toggles preserved. Pure graphics no RNG or sim mutation.
- Co-op combat-1: separate host-authority arena, bounded inputs and snapshots, 3 waves, auto-attacks and revive, offline practice adapter. No ordinary save access and no claim native phone/LAN verified; see COOP-PROTOCOL.md.

## TEST1 0.6.0 EXP (не переносить QA и эксперимент в T2 без проверки)
- ChapterMastery: per-hero, per-land fixed local ranks plus bounded average inheritance. Old class deltas blend 75% on later maps, forest exact. Current chapter cost and caps validated at purchase; old save ranks untouched. New map power warrants user testing after migration.
- HeroBuilds: explicit opt-in native-attack tradeoffs, run-local selection, default neutral, legal trial gate, bounded visual cues; no new evolution slots or global power boost.
- EliteEnemies: independent clock tickets, no spawn RNG consumption, cap1 enemy/loot, rank/affix telegraphs and locked actual damage, single pickup choice. No extra gold and no support/boss upgrades.
- This branch changes only the QA storage keys and unlock defaults separately from clean source. Never merge its QA bootstrap into TEST2.
