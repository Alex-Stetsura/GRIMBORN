# GRIMBORN visual acceptance standard

Owner's direction, 31 December 2026: “Всегда сверяй прежде чем то такое вносить, 1-2 карта основа как все должно быть.”

The actual original Forest and Cave (maps 1–2) are the reference, not a generic dark-fantasy prompt and not GRIMVEIL or GRIMHOLLOW. Use their existing in-game silhouettes, materials, ground, architecture, color/contrast and world scale as the sole standard. Keep original approved models and scenery unchanged unless explicitly requested.

- For characters, prefer the existing Huntress's detailed, stylized volume and opaque readable material; different heights, widths, mass and silhouettes remain meaningful.
- For bosses and regular mobs, compare real Forest Marshal/Martyr and Cave Troll/Slime in the same logical display size. A larger source raster must not make a new creature look like a different game. No photorealism, ghosted bodies, photographic noise or flat icon-like models. Distinct actions and readable effects are required.
- For scenery, compare actual map-1/2 engine frames under the same zoom, viewport and lighting. Late environments may have different identity and materials without switching rendering language. A new texture must fit the original stylized terrain rather than mask it.
- Do the side-by-side comparison BEFORE integrating/publishing each new set. Check the real renderer, not merely an isolated attractive concept. If inconsistent, correct or reject it; do not publish on the strength of a code test alone.
- Verify native source opacity, legitimate authored resolution, animation anchors and actual display size. Preserve collision, warnings and fair damage. tests/style-first-map-world.cjs uses exact first-two-map pixels and world state for the TEST.99 correction; run separately with QA_WIDTH=390 and QA_WIDTH=844. tests/style-anchor-contact-sheet.cjs produces the native style comparison. Extend the acceptance tests when adding more art.
- Show substantive before/after changes to the owner in chat with honest labels (concept/source/test/live). Do not claim real iPhone validation from desktop or native test renderers.

## Material and attack-direction gate (TEST.112)

- A scenery refinement must preserve the same projected solid footprint, camera, scale and recognizable silhouette. Improve only material legibility (stone seams and chipped planes, worn wood and roof tiles) when original broad shapes match. Keep map 1/2 exact; use `tests/architecture-material-world.cjs` for all 48 quality/viewport/world combinations, and split `QA_MAP=0..7 QA_WIDTH=844` if native canvas memory is tight.
- For a recurring boss, preserve distinct phase markers (e.g. Marksman's heated shoulder flanges in phase III). A ranged attack pose must actually aim in the committed direction: front toward the camera, back away, sides corresponding to the shot. Do not shift body height/foot pivot during attack or replace readiness with a static walk. `tests/marksman-material-native.cjs` exercises actual native phase, crowd, cardinal pose and reward parity.
- This is quality control, not a demand to repaint approved assets. The Cathedral gargoyle remained unchanged after comparison because its matte carved stone wings/volume already match.

## Persistent reference lock (recorded from TEST.117)

Before integrating any model, scenery, effect, or renderer changes, run `node tests/style-reference-lock.cjs`. It checks 374 actual native RGBA references: the original Forest/Cave world at three qualities and both orientations, 4 original boss profiles in three phases and real action/facing poses, Huntress poses, 15 existing ordinary region models, and the bell/compass/reliquary/hammer/chain inventory variants. The generated contact sheet shows the actual world and models at consistent gameplay sizes; use it for the human visual comparison of any new asset. A passing hash proves the anchored old art hasn't drifted, not that a new model fits; still render the candidate side by side before publishing.

The reference is committed data, independent of temporary directories or historic Git object availability. A failure is an investigation, **not** permission to record the candidate as its own reference. Only a deliberate change to the original approved reference, following visual review, may be recorded explicitly with `--record --approved-reference-change`. Do not rebaseline to hide a regression.
