# GRIMBORN 0.9.0 · 3D SOLO TEST.98 (candidate)

## Selected-only original cinematic actors
The same 20 independently authored 320×320 neutral poses now travel with the selected hero's already existing motion group. The default Barbarian remains immediately ready; the other nine characters no longer force their full story-only raster data onto the title screen. All ten menu thumbnails and the existing motion request/cancellation/retry logic are unchanged. Motion registration requires both exact neutral poses for a newly selected base actor; no partial actor can start the game. All future Arachnid stages and Morbius bat remain under the original group gate.

Initial raw classic-script bytes: 31,516,544 → 29,048,122 (−2,468,422 bytes, ~7.8% of TEST.97 startup JS). This is a raw script-delivery measurement, not an actual seconds/FPS claim. The single-file offline version still contains all data. No authored pixels, body proportions, animation, cutscene dialogue, gameplay, rewards or save state changed.

Actual native tests: 20 original frame hashes × two viewport orientations (40 pixel checks), 40 real dialogues, movement only where the actor travels; all tested unchanged. Real parser-inert selected-only loading, all ten thumbnail and motion groups, late/cancelled requests, restored selection and retry gates, plus full native gameplay regression passed. Physical iPhone/Safari validation still pending.

## Late-map XP audit (TEST.97 exact baseline, no gameplay edit)
Native telemetry-only trace reproduced the two focus-off routes bit-for-bit in run time, level and boss count. Necropolis generated 1,056 raw XP; 430 collected, 618 lost solely by leaving drops >900 units behind, 8 remained. Abyss generated 2,406 raw; 1,277 collected, 1,113 lost by distance, 16 remained. Zero raw XP lost to the 350-gem cap in either route. Exact conservation of raw XP in both runs. No justification for a cap change or free XP: the issue is the route and pressure, not a broken gem limit. Reproducer and table: `tests/late-gem-retention-audit.cjs` and `tests/late-gem-retention-audit-results.csv`.
