# GRIMBORN rare encounter cues — isolated .154 candidate, not published
Baseline exact root TEST.154 f55f5f565acee8ad45293694f9f4c22094b6fdab.
Root was not edited; the thin overlay shares read-only source except one copied runtime file and new test files.

## User-facing changes
- All twenty rare encounters had the same pulsing 23×10 floor ellipse and common 25-radius glow even around ordinary humans, wagons and stone buildings. These were decorative, not a damage/safe-zone/range indicator. Removed both generic decorations. Native tents/campfires, cage, chapel, wagon, grave, well, merchant and other people/props unchanged.
- The waiting label was always rendered with a 138×14 rectangular dark banner (276×28 CSS-pixel render at high scale). It now uses the same name/icon/color and dark outlined lettering only after actual discovery and within the existing distance <180. The final 24 units fade the title, not the physical object. Returning farther hides the label even if already discovered. No new prompt or map marker. The actual <28 automatic interaction, original discovery toast, navigation, offer/modal and active labels/HP bars unchanged.
- Genuine magical or functional motifs remain: blood rain, shattered seal runes, soul, portal, specific relic/altar/fire light, arena boundaries, shelter/escort lines, collector objective progress/radius, active danger warnings and enemies. The formerly generic glow is removed, not these authored effects.
- Actual «Охота на чудовище» trail was four rectangles with bright square toes. Replaced only those with four staggered animal pad/three toe/claw impressions, local muted earth/stone material for the current map. Same four positions and footprint envelope, no light/particle/spawn/collision or RNG changes.

## Verified
- `rare-site-cues-native.cjs` actual index/native Canvas, 40 event-view cases (20 events x 390×844,844×390). Actual far undiscovered, near discovered, <28 offer, active progression when accepted, or finished choice exact pixels. All changed pixels within exact permitted union of old halo, generic glow, waiting label area and tightly bounded track shape only. Actual render traces exact after excluding only those original 23×10 ellipse, last generic glow and exact 16 old track rectangles. All remaining path, light, zone, rune, active HP and enemy warning calls unchanged. State, offer HTML and markers exact. All 20 names still render when discovered/near; no hidden character/asset removal. Raw results.
- `rare-site-cues-functional.cjs`: all20 at exactly 180 /179 /72 /180 revisit, <28 actual offer (at 28 still play; at 27 encounter), no duplicate label or actual modal behavior change, same complete state and RNG stream; four active defender/escort/siege name labels exactly identical and eight regional elite warning renderer traces exact. Actual active HP trace also covered by native comparison.
- `rare-tracks-native.cjs`: all six eligible map pools (Forest, Cave, Village, Swamp, Fortress, Abyss), both orientations with high and low quality, 12 paired cases / 24 quality snapshots. No new navigation, state/RNG and pixel envelope exact. Parent-reviewed actual forest full frame.
- Existing `random-encounters.cjs`: all20 actual offers/rewards/choices, 3% selection, cost, refusal/fail, completion and idempotence. Existing `regional-rare-encounters.cjs`: 8 local regional pools ×20 and 16 real 22/60Hz warning, lock, dodge, hit, cover, freeze lifecycles. Existing `encounter-difficulty.cjs` completed in initial halo-only candidate; final change was pure trail painter and final native/functional all groups repeated. No blanket difficulty claim, no physical iPhone claim.

Native board paths:
`/tmp/grimborn-rare-cues-final/{390,844}-rare-near-{1,2}.png`, all20 before/after actual game-size unscaled crop.
`/tmp/grimborn-rare-cues-final/{390,844}-rare-tracks-regions.png`, exact old/new in all six eligible maps.
Full actual far and near sample screenshots in same directory, raw `results.json` and `tracks-results.json`.

## Integration check
The root initially compared TEST.155 title against TEST.154 and the exact menu HTML assertion correctly rejected the version-only difference. Repeated the actual candidate checks with both titles TEST.154 (unchanged tests); the root all-40 native and 12 regional track raw JSONs then matched the isolated candidate byte-for-byte. The release title changes only after these paired checks.
