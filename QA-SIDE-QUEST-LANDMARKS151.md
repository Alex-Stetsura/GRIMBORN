# TEST.151 candidate — real ordinary side quest landmarks

Exact source TEST.150 index SHA256 `f6e8db4807d19439fc0f694e167fcbf9bde0b32afadca6020b68e3ab4c5d25f8`; `src/side-quest-visuals.js` SHA256 `77e0810f629ad3ff0c93ecbedee8f1d2f9a387034cd613739899fb6f9abe6dba`.

Actual baseline approach sheet `/tmp/gb150-quest-sites-before.png` confirms old flat flag, lamp, bell, and obelisk stand-ins. Village already shows an original wagon immediately behind its obsolete block model; Necropolis a real floor seal directly below the obsolete slab. This candidate corrects seven real map landmarks using existing native models only:

- Cave: actual same-map static miners' lantern (no dynamic lit overlay), exact quest anchor.
- Village: expose original physical wagon; only remove obsolete separate decorative post on the actual cart layout.
- Swamp: existing original unlit beacon.
- Fortress: small same-region native banner, at entrance sign, distinct from full real objective banner beyond gate.
- Cathedral: existing authored bell, scaled to prior bell envelope.
- Necropolis: expose real floor seal on actual epitaph layout, remove obsolete duplicate slab only.
- Abyss: existing original native `voidObelisk` at current site; previous placeholder fallback retained if the registered map sprite is missing.

Forest: deliberately pixel-exact original sign. No semantically matching approved broken watch-sign asset was located; do not make a Forest green watchsign into a Fortress red banner. Legacy map2/6 non-layout fallback retained. No changes to any original authored pixels, terrain, geometry, marker/rings, discovery, quest coordinates, completion, deadlines, actual enemy targets, rewards, content agent's Forest clue or secret vessels.

## Native proof

- `QA_WIDTH=390 node tests/side-quest-landmarks-native.cjs ../gb-release-quest-sites-baseline /tmp/gb150-quest-sites-proof.png`: PASS48 real paired states, 32 native frames, all eight approach/discovery/offer/active paths, pixel exact Forest and all unrelated secret frames.
- `QA_WIDTH=844 node tests/side-quest-landmarks-native.cjs ../gb-release-quest-sites-baseline /tmp/gb150-quest-sites-landscape.png`: PASS same counts.
- Pixel differences confined to old local quest-site envelope; actual live battle rings, heroine, original world and secret visuals remain exact. `/tmp/gb150-quest-sites-proof-active.png` and `/tmp/gb150-quest-sites-landscape-active.png` compare actual active scenes (not static mockups); viewed portrait proof. Original interaction marker colors/geometry remain same. Additional Cave/Swamp collection-point placeholder drawings outside this patch deliberately unchanged.
- Real iPhone not tested in this isolated harness.
- Existing `style-reference-lock.cjs`: PASS374 exact native map/art references, no rebaseline.
- Existing `side-quests.cjs`: PASS eight actual map runs, all original discovery/offer/quest combat/collection/one-time reward/failure and cleanup conditions.
- Historical `region-quest-art-lazy.cjs` not applicable to this .150→.151 source comparison: it requires a separate pre-deferred exact base checkout (asserts a four-atlas eager→deferred transition). Exploratory invocation without that base exited at `Exact base checkout required` before examining candidate. No assertions were changed and it is not counted as a pass. Existing runtime packaging/metadata were not modified; actual .151 native game fixture loaded regional source successfully in both viewports.
