# Rare caravan — optional moving intercept (TEST.169 candidate)

Exact reference: TEST.168, commit `b7338ca3f199e50cbbd86968821d4bf2844cbb8c`, tree `7560bb82fffdbfcac3a53b17944d579d75d1248c`. Only runtime module changed: `src/random-encounters.js`. No new render code, art, geometry, currency, event chance, difficulty, health/damage stats, or persistent field. Existing authored cart, chest, driver, native enemy types and the current map marker remain. The driver uses its existing stationary pose when the actual cart stops, not a decorative stopping effect.

## Gameplay choice

The existing caravan pursuit is unchanged. For ordinary solo runs, when the actual native cart destination is a clear straight lane (150–240 world units, radius 32 with no blocked endpoint or intervening solid geometry), the offer adds «ОСТАНОВИТЬ ОБОЗ». The cart moves normally; after travelling 64 units, the player must stay within 29 units with line of sight for 2.2 continuous seconds. Leaving proximity or real accepted incoming HP damage resets progress. The route must be intercepted before the cart reaches its original destination. If successful, the cart and driver stop at their actual current location; subsequent waves spawn around that location. There is still a full 52-second deadline, all 14/16/18 guards must actually be defeated by the solo player, and the player must come within 35 units of the stopped cart with clear access to receive the original +60 base regional gold and +30 XP. HUD text reports the real hold and remaining distance, then the remaining guards and deadline. Early or duplicate settlement is denied. No special payout for choosing the alternative; the risk is missing the intercept or losing the close hold to incoming damage, in return for choosing an earlier location to fight the original waves. The old path stays available including when geometry is blocked or another mode is active. The original 3% one-time rare roll and all pools are untouched.

## Actual paired source tests

```
node tests/caravan-intercept169.cjs ../reference-168 /tmp/caravan-169-proof
node tests/caravan-intercept-organic169.cjs /tmp/caravan-169-organic.json
node tests/random-encounters.cjs
node tests/regional-rare-encounters.cjs
node tests/refugee-evacuation.cjs ../reference-168 /tmp/refugee-parity-169
```

The first test loads the real index and Canvas source in portrait 390×844 at 22Hz and landscape 844×390 at 60Hz. Forty default rare accept cases (20 events × two viewports) have byte-identical complete sampled runtime state and full Canvas RGBA. Ten complete native original caravan routes (five naturally eligible lands × two viewports) have exact state, pixels, wave times, movement, payout and saved kill totals against TEST.168. The only changed original offer UI is the additional optional button on a clear lane.

Ten controlled alternate routes in Forest, Cave, Village, Fortress and Necropolis at the same two frequencies used the actual player movement, existing enemy update/attack and the native cart movement, with scripted invulnerability and controlled native hit/death calls to isolate completion. No direct reward injection. All stopped after 108.18/107.67 world units at 5.409/5.383 seconds, with four live original guards and 73.82/74.34 units of the lane still ahead. The true visual travel stopped, and the cart remained stationary during all further waves. Player leaves the cart, clears all seven waves, then returns via native legal walking. Before returning, no reward is possible. Original spawn times/type counts matched the chase at each map/frequency, reward was exactly 60/69/78/96/114 gold (existing regional multiplier), +30 XP, and ordinary 14 killed/bestiary count increments only. Explicit save persisted the exact expected profile; no entitlement/campaign/progression change. Warrior and Nightmare additional controlled completions passed both frequencies (16/18 guards and original Forest reward). All original phase, state and economy semantics preserved.

A native spawned guard, positioned at contact for a targeted fixture, inflicted 8.0109 actual HP damage at both frequencies and reset the continuous close hold. Normal separation resets hold; pausing does not move cart or progress hold. Missing the destination, timeout, death, exit, decline, foreign kills and premature/repeated settlement cannot pay. Native blocked geometry rejects the option while preserving original chase. Forced mode fixtures (trial, expedition, coop marker) reject the intercept and keep original acceptance state exact apart from the test-specific monotonically allocated event ID. The normal engine itself does not update rare events in expeditions. Original rare-events suite also passed all twenty successes, 3% probability, refusals, failure/expiry and costs. Original regional pools and sixteen native elite warning/hold/track/lock/dodge/hit/freeze/cover lifecycles passed. Existing refugee evacuation native paired suite passed unchanged.

## Separate full engine combat evidence (not a synthetic kill fixture)

`tests/caravan-intercept-organic169.cjs` uses the real ordinary LV1 Barbarian (175 HP), normal engine `update`, native auto-weapon and full enemy simulation, no health/damage edits, no invulnerability fixture, no forced kills. Only the rare placement is forced for an isolated test and unrelated ordinary spawns/boss scheduling are suppressed. Fixed movement policy: orbit close to the moving cart at radius 21, orbit at radius 58 once stopped, return after the actual guard kills; select the first actually offered level-up card, not forced upgrades. Both predetermined frequencies used the same policy and completed:

- 390×844 / 22Hz: stopped at 5.409s/108.18 units, 14 actual solo kills, final 149.32/175 HP, LV3, two real choices, 21.818s, +60 gold/+30 XP.
- 844×390 / 60Hz: stopped at 5.383s/107.67 units, 14 actual solo kills, final 142.71/175 HP, LV3, two real choices, 21.417s, +60 gold/+30 XP.

This confirms the hold can be completed while under real guard pressure and normal HP, not that the whole campaign is organically balanced. No human player, physical iPhone, or browser performance testing. Eight actual native controlled screenshots (moving/stopped Forest and Fortress in both orientations) are generated by the first test; no new game art or geometry. Separate illustrative comparison board contains unretouched native source frames with captions outside them; not browser/phone screenshot.

Source and proofs:
- `src/random-encounters.js` SHA-256 `400730998b0e9081c99027479fc9e89349a087a30534d679a535a633f0c71bf4`
- `tests/caravan-intercept169.cjs` SHA-256 `0b125525f6c78931d62c21a0cb3376a0678dbc043b6eb674d2476aa021ee03a1`
- `tests/caravan-intercept169-results.json` SHA-256 `d20ad7792bf0a7a4298fb011f12a30a806623d030f4b1b56766f844d544b84d0`
- `tests/caravan-intercept-organic169.cjs` SHA-256 `2984a61837fe3deebe2ec26478f1b079cbe1a55ed4c76b51792100484d7fe85c`
- `tests/caravan-intercept-organic169-results.json` SHA-256 `3cd3dac2a0748670d0966de957ae24b85aac49583be345078f38910f0101afef`
