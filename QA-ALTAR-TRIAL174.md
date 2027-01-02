# TEST.174 — Black Altar: blood price or timed curse trial

Baseline: exact TEST.173 commit `55784ea03a16cc808160421dc675650ff0a98ba2`.
Runtime changes are limited to `src/random-encounters.js` and
`src/encounter-visuals.js`; no new assets, animation packs, music or enemies.

## Player-facing difference

The existing Black Altar rare event keeps its instant blood-price option:
20% maximum HP, 35 base gold (existing regional/economy multiplier),
+35% damage for 120 seconds. It keeps the original HP threshold and
one-time 3% encounter roll/pool.

Ordinary solo players can instead **Испытать алтарь**, but only if a real
two-sided 116-unit escape lane through the native altar is traversable
for the normal 12-unit collision radius. This option is not offered in
trials, expeditions, co-op, low-HP or blocked fixtures. It does not pay
or sacrifice health immediately. Three warnings use the existing
committed blood-rain strike path: first after .8 s, subsequent 3 s
apart, 1.05 s actual warning, 34/36/38 world-unit radii by difficulty.
The hero must stay within 120 world units, receive no accepted HP
damage, and physically return within 26 units with clear line of sight
before 15 s. It is not a teleport or separate arena. Defensive effects
which genuinely prevent HP damage are valid. Any accepted ordinary
damage fails as well as an accepted curse strike. Failure shows the
reason (damage, outside, time or death).

Success awards exactly the same base payout and 120-second buff as
the paid route, beginning at actual completion. No event mobs or XP
are added. No extra event-plan or reward RNG roll. Existing native
strike particles/SFX use their usual engine behavior. All old event
behavior and default reward paths are exact. A thin native outline
shows ONLY the actual 120-unit failure limit, while original native
red warning/strike overlays show real committed damage. No new
decorative ring, particle style, icon, asset, or permanent world
rendering. The existing altar model is unchanged.

This is a choice between guaranteed immediate reward for health, and
a time/damage-risk challenge. It is not necessarily better or harder
for every class or build; the sample below is small and deliberately
includes failed routes.

## Controlled native entry-point QA

Run:
```sh
node tests/altar-trial174.cjs <exact TEST.173 checkout> <proof-output-directory>
```
Actual index scripts, native Canvas, native player/enemy/encounter
updates and real collision. DOM/storage are test stubs, not a physical
phone. Positive controlled routes isolate other enemies and use fixture
HP to focus on the committed warning; no claim of organic difficulty.
Both orientations (390×844, 844×390) at both 22 and 60 Hz:
- 80 legacy event paths (20 each) state, RNG and full native RGBA exact.
- 40 paid altar paths (all eight maps, plus Swamp Warrior and Cathedral
  Nightmare at each orientation/rate) exact state, RNG, RGBA and HP-cost.
  Some forced test maps are outside the altar's existing natural pool;
  this tests geometry only, not a change to the pool.
- 40 new controlled real walks, each three fixed warnings escaped
  physically, real reach/LOS return, same regional payout, no XP or
  event spawn, buff duration exactly 120 seconds. Completion times
  8.33–8.36 s in these deliberately isolated lanes.
- Actual accepted strike and actual ordinary damage both fail; no pay
  on expiry, death, leaving, refusal, invalid answer or premature/
  repeated finish. Pause does not resolve a warning. A genuine
  Dawn Ward absorption preserves the no-HP-loss trial.
- Trial / expedition / co-op / low HP / blocked position preserves
  original offer/accept state, no alternate button, no legal alternate
  selection. Legacy paid HP cost and 3% plan remain unchanged.
- Existing `tests/random-encounters.cjs`,
  `tests/regional-rare-encounters.cjs` and
  `tests/style-reference-lock.cjs`: PASS, including all 374 native
  map/art references; no refreshed reference.

Exact controlled output: `tests/altar-trial174-results.json`.

## Actual ordinary run receipts (not scripted success)

Run:
```sh
node tests/altar-trial-organic174.cjs <result-json>
```
The sole rare event placement is forced at 75 s, its earliest existing
normal schedule. The regular enemy spawn scheduler, normal combat,
movement, damage, XP and legal rank options all remain active. No
direct player/monster HP or invulnerability modification; no scripted
kills or new ranks. Fixed strategy selects first actual offered upgrade
and walks legal paths. Each paid/optional pair shares the predeclared
deterministic engine seed, initial build and route before the offer.
The two Huntress seeds were declared separately after the first two
honest Barbarian failures. No gameplay tuning after those failures;
they remain recorded. The repeated test pairs verify deterministic
results, not a reroll.

| Hero / seed | Rate | Paid result | Optional result |
|---|---:|---|---|
| Barbarian / 12345678 | 22 | instant, 200→160 HP | FAILED 7.14 s; 196.787/200 HP, ranged damage 3.213 after 2 resolved warnings, 13 genuine ordinary kills, 467.45 units walked, no payout |
| Barbarian / 12345678 | 60 | instant, 175→140 HP | FAILED 5.47 s; 171.787/175 HP, ranged damage 3.213 after 2 resolved warnings, 17 genuine ordinary kills, 352.80 units walked, no payout |
| Huntress / 17686857 | 22 | instant, 125→100 HP | DONE 8.41 s; 125/125 HP, 3 resolved warnings, 14 genuine ordinary kills, 634.27 units walked, same 35 gold / +35% damage 120 s |
| Huntress / 17791586 | 60 | instant, 125→100 HP | FAILED .18 s; 119.7755/125 HP, ordinary hit 5.2245 before first warning, no payout |

The successful Huntress arrived at actual time 75.36 s. The same seed's
paid path had identical prior ordinary run, 95 kills and 103 spawn
receipts; alternate run finished with 109 kills and 116 spawns. Extra
ordinary kills over elapsed time are ordinary gameplay, not additional
altar-created XP or enemies. One success and three failures in four
fixtures is not a population clear-rate or balance conclusion.
Exact output: `tests/altar-trial-organic174-results.json`.

Optional `ALTAR_TRIAL_PROOF` environment variable requests native
canvas screenshots of actual warnings/resolutions/result (not an
iPhone recording). The non-render simulation remains the acceptance
receipt. User device, subjective performance and rare-event natural
incidence not verified here.
