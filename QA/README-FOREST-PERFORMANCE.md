# GRIMBORN Forest 0.8.5 render performance audit

Private staged checkout from grimborn-105-cave-mobs-stage, ec79b9e7af4ade09e5ae462ca50b2b24607a90e0. No production/source branch modifications outside this checkout.

## Method and limitations

Native software raster (@napi-rs/canvas) via actual production index scripts, seeded deterministic VM (390×844 mobile viewport; logical 195×422; high backing 390×844, medium 293×633, low 195×422). All seven actual painted Forest mob raster atlases ready, same scene, map, weather seed, enemy positions and quality. New harness uses actual native decoded Image objects rather than converting every Image into a Canvas — previous runner's copying is not representative of the browser. Each variant/config runs in a separate process, actual native draw calls measured as elapsed wall time. 3 explicitly cold terrain-cache passes; 3 warm-ups then 20 samples warm and 20 samples while stress-scrolling 16 x/5 y units per frame (deliberately faster than normal walk). Second instrumented high sequence reverses process order, 30 samples warm/scroll; stage timers separate world, terrain, lighting, sort, landmark, mob draw. The cold p95 for 3 samples is the maximum, not a population percentile; no actual browser presentation FPS or real iPhone claims. Render-only synthetic scene, not an actual fight or GPU/driver benchmark. Host background load and native allocator noise contribute variance. Native RSS is process-wide and includes native memory of all decoded assets; do not map to phone memory or claim a leak from RSS alone. 

## Root cause and minimal safe change

Cold terrain compositing dominates first-frame/new-chunk CPU (~40–78ms terrain median in sequential matrix, vs typically <1ms warm), not enemy depth sorting (~0.005–0.021ms median), not sprite draw (~0.3–1.1ms median), and not capped lighting (1.65–2.67ms median in high instrumented repeat). A cold chunk unnecessarily cropped a full atlas, uploaded a 17×17 mask, and composited three canvases even when every rounded alpha in that mask was zero.

Candidate only changes forestPlate() inside terrain.js: calculate the existing mask first and skip the compositing only when its every alpha byte is zero. No new cache, no changes to texture density, position, distance, depth order, animations, enemies, lights, physics, difficulty or visible pixels. Existing corner/road noise is unchanged. For the cold initial view six of 32 overlay masks were provably zero; across 21 positions in stress path, 183/936 masks (19.55%) are zero (counts over visible tile sets, not unique chunks).

The more aggressive pre-scaled material cache was rejected: high across 30/60/120 native RSS increased about 320→493MB, and scroll p95 worsened; no need to change raster atlas. Sprite atlas remains actual original image crop, fallback cache 288 maximum. Light budget remains low10, medium18, high24 on small viewport, texture limit 33, measured only five actual light textures. Depth sorting remains untouched and not a bottleneck at 120 enemies. Terrain cache existing limits remain unchanged and seam/source integrity preserved.

## Matched outcomes

All native times in milliseconds, table baseline → zero-alpha candidate; medians and p95 in CSV. No rates converted to FPS.

| Quality / enemies | Cold median | Warm median / p95 | Stress scroll p95 | RSS end (MB) |
|---|---:|---:|---:|---:|
| High / 30 | 76.3 → 68.1 | 5.5/10.7 → 3.6/4.9 | 42.5 → 30.7 | 323.1 → 320.7 |
| High / 60 | 107.4 → 74.5 | 4.8/6.0 → 4.1/4.8 | 42.9 → 29.5 | 328.8 → 322.9 |
| High / 120 | 65.3 → 55.5 | 5.0/8.9 → 4.7/4.9 | 45.5 → 29.2 | 325.1 → 324.8 |
| Medium / 30 | 45.9 → 43.9 | 2.9/4.6 → 2.7/3.7 | 17.9 → 16.7 | 231.4 → 230.1 |
| Medium / 60 | 54.2 → 49.8 | 3.7/5.8 → 3.5/4.1 | 21.7 → 17.9 | 232.1 → 234.0 |
| Medium / 120 | 47.1 → 45.5 | 3.9/6.0 → 4.0/5.0 | 21.0 → 21.0 | 237.5 → 239.2 |
| Low / 30 | 45.6 → 46.5 | 2.6/12.5 → 2.5/3.1 | 23.2 → 20.2 | 219.0 → 215.2 |
| Low / 60 | 45.5 → 48.7 | 3.1/4.2 → 2.9/3.4 | 25.4 → 25.0 | 216.5 → 218.7 |
| Low / 120 | 49.7 → 46.3 | 3.5/4.1 → 3.9/8.0 | 22.5 → 18.1 | 223.1 → 223.5 |

Reverse-order high instrumented repeat, stress p95 41.3→34.5, 44.3→38.1, 33.4→34.5 ms. Cold medians 83.2→62.1, 69.7→81.2, 63.4→69.4. Different cold/warm timing is mixed, but mathematically redundant compositing is removed exactly, native RSS comparable, and 2 of 3 reverse-order high p95 samples improved. Do not claim universal acceleration or absence of remaining spikes.

## Regression and delivery

- `tests/forest-raster-parity.cjs` actual native bitmap 48 chunks (all 3 quality ×2 art style ×8 positive/negative world coords); exact byte-for-byte RGBA equality, max difference zero.
- `forest-depth-seams.cjs`: 16 adjacent real chunks, seam delta 6.29 vs interior 10.86; continuous masks.
- `light-atlas.cjs`, `location-geometry.cjs` and full game `regression.cjs`: pass, real index and normal engine entry.
- Production patch is `QA/forest-performance.patch`. Benchmark and regression scripts only used in QA. Full CSV tracks medians and p95 plus process memory before/after cold/warm/scroll and allocation counts for rejected and accepted experiments. No publication.

User test needed on two representative iPhones after integrating with other Forest art changes: same high/medium/low selection, 10-minute Forest play, actual movement/dash across chunk boundaries, large battle and final boss. Record actual rendering cadence and temperature separately; compare same device/current release. 
