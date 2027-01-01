# GRIMBORN TEST.161 stable native profiling

Scope: unchanged MAIN `8ec0a091d9235864e3b27aa5a2f9913a5efe176f`. Read-only source; no culling, floor, Book, ordinary-fireball candidate or threshold retests. No gameplay, visuals or source optimization applied.

## Method

One deterministic stress scene recipe for both authored baseline regions (Forest, Cave), portrait390×844 and landscape844×390, DPR3, High/Auto, native canvas backing exactly390×844 or844×390, lighting/fog/particles enabled. Real engine `loop()`, actual `spawn()` with 96 ordinary and two recurring bosses, deterministic legal positions near the native world geometry, 97–98 initially visible, 96–98 remaining visible near end. Huntress with normal combat systems, fixed 12-minute time, test HP/XP safety fixture, and deterministic movement. This is a crowded rendering diagnostic, not earned balance or representative real-device gameplay.

Three 24-full-frame blocks for each map/orientation (12 blocks,288 frames), independently reset to identical deterministic state and warmed with eight native frames; V8 CPU profiles after warmups and wall/user/system CPU measurements. Separate 24-frame stage timing per cell with broad instrumentation around actual functions, no bypass. One preliminary partial block ended on a QA harness top-level const redeclaration before repeat block2; retained separately, excluded from scheduled measurements, corrected only test scoping. No source edits.

The native Napi/Node canvas and fake DOM are not WebKit/GPU/physical iPhone; profiler sampling, asynchronous native work, cache state and GC introduce considerable variation, especially Cave. No phone FPS or percentage speedup claimed.

## Observations

| Map / orientation | 3 block medians ms/frame | P95 range ms/frame | Separate stage render/update/world/lighting ms per frame |
|---|---:|---:|---|
| Forest 390×844 | 52.67 / 44.37 / 44.25 | 49.27–66.62 | 38.48 / 3.85 / 4.95 / 11.59 |
| Forest 844×390 | 44.06 / 44.13 / 46.07 | 49.55–68.68 | 39.36 / 6.04 / 5.13 / 11.16 |
| Cave 390×844 | 42.89 / 36.33 / 13.64 | 16.00–61.65 | 15.95 / 5.08 / 2.01 / 2.95 |
| Cave 844×390 | 43.76 / 18.04 / 14.98 | 17.42–58.81 | 11.79 / 4.28 / 1.90 / 1.46 |

- Stable Forest CPU profile attribution is render-heavy, approximately 83–91% of sampled loop time. `src/mob-art-v2.js:938` body+contact shadow draw accounts for 323–430ms/24 frames across Forest blocks, largely native image compositing (208–311ms). This visible body render is required, not duplicated. Pure pose computation is only ~4–12ms/24; warm sprite lookup ~6–9ms/24 in Forest.
- `src/renderer.js:609` lighting accounts for216–310ms/24 Forest frames. `src/light-atlas.js:24` native sprite mask/additive draw ~154–231ms/24, full darkness layer compositing ~51–74ms/24. They are distinct blending operations; combining or omitting them without proof would change pixels. Atlas creation is already cached, not repeatedly rebuilding textures.
- Cave native cost varies drastically despite identical deterministic state. Representative cumulative MobArt body draw ranges90–451ms/24, including native draw49–296ms. Cave lighting similarly ranges27–104ms/24. This does not isolate a source optimization and cannot safely be treated as a comparative regression.
- Concrete avoidable source work: `graphics.js:2184` recomputes deterministic ground décor candidates and calls `LocationGeometry.blocked(map,wx,wy,5)` every frame for repeated static coordinates on Forest/Cave, with a temporary query array (`src/location-geometry.js:65,77`). Stack attribution under this static collision check is only ~0.5–4.9ms per24 frames (≤0.21ms/frame); some blocks had zero hits at profiler resolution. A bounded render-only memo could avoid some allocations but its measured upper bound is not worth collision/parity risk.
- `src/mob-art-v2.js:640` cold pose creation accounts for44–80ms/24 in initial blocks then3.9–11ms/24 warm. `src/nocturne-prewarm.js:8–19` already incrementally warms near-term ordinary variants, explicitly only selected early mobs and even frames. This test harness does not execute idle callbacks; the 12-minute fixture intentionally moves away from spawn. Therefore no real-game prewarm defect or savings established.
- `terrain.js:243` first-visit tile generation is present in some cold blocks, warm stage terrain mean0.09–0.26ms/frame. Tile cache and scroll-ahead already exist. No floor candidate rerun or terrain optimization proposed.
- The V8 profile shows required native Canvas drawImage/custom_gc/native binding costs, not a repeatedly rebuilt high-cost layer or duplicated full render. Source-level DOM HUD writes were not measured by this fake DOM and are not claimed as browser bottlenecks.

**Disposition:** No reliable, meaningful avoidable hot-path saving found. Preserve original models, lighting, warnings and current release. If further tuning is warranted, the bounded static décor memo and idle pose prewarm are investigation candidates only, not approved changes. A real iPhone Safari acceptance remains necessary.

Evidence: `results.json` SHA256 `9708ccb593365c5b776884f5228abcce54a1668e3fa866bcf6e9afe390496a28`; `audit.cjs` SHA256 `186cc55820c9a785a1498cf184e4a9ade5c7693086132a1584a3f97639ebaf09`; 12 separate native CPU profiles and run.log. Exact root git status clean.
