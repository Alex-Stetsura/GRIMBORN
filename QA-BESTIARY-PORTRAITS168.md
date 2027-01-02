# GRIMBORN · illustrated discovered bestiary (candidate)

Exact baseline TEST.167: local commit `8a281b618b7d543c0f85c0330a0e773d63d5f3a2` / tree `6aaa595066ce76688c6b1f93fe27bd0362da6580`. Existing paid bestiary had 57 ordinary and 3 special creatures listed only by name, count and (after a recorded defeat) tactical description. The actual native models are a more useful way to recognize already encountered creatures.

## Actual art, not a new game style

- One static `art/bestiary-portraits.webp`: 768×768, lossless compressed 507,718 bytes, SHA-256 `43c1cdaa0cfea4161722b76d9800965252829bb3e64efc245ed2c1e810b3fa26`. 60 existing native front/standing poses cropped to their complete alpha>0 silhouette and proportionally placed in 96×96 cells with 4px margin. CSS displays each as 48×48 at 2× raster density with ordinary smoothing. No new concept art, colors, model variants, animation, geometric decoration or modification to the existing native assets.
- `scripts/build-bestiary-portraits.cjs` regenerates from actual `MobArtV2.sprite`, `LateSpeciesArt.sprite` and the three genuine special-enemy `BossArtV2.sprite` phase-I front frames, with actual region start/ownership checks. `art/bestiary-portraits-provenance.json` records exact 60 source-pixel SHA-256s, region/ID, source API call and crop. No external input. Atlas test proves identical regenerated encoded bytes, identical decoded nontransparent RGBA including alpha, no neighboring cell spill, 60 distinct actual native source hashes, and four unused cells transparent.
- `src/ui.js` adds a decorative `aria-hidden="true"` 48px portrait only to a creature with positive saved kills. Existing name, count, lore/tactical note text, section, purchase gate, open region, dossier, and save data are unchanged. Unseen rows and unpaid bestiary markup remain exact. The new CSS is scoped to the existing bestiary row; text remains selectable and no new controls/interaction targets are introduced. A CSS resource is referenced only by the portrait class; no eager script loading, in-menu native-art decode, region registration or game-render addition. Actual browser fetch/layout was not measured locally (see limitations).

## Native paired checks

Commands from candidate (compare exact prior checkout):

```
QA_WIDTH=390 node tests/bestiary-portraits-native.cjs <prior> <proof-directory>
QA_WIDTH=844 node tests/bestiary-portraits-native.cjs <prior> <proof-directory>
node tests/bestiary-portraits-atlas.cjs
node --expose-gc tests/bestiary-portraits-portable.cjs
node tests/bestiary-regional-index.cjs
node tests/style-reference-lock.cjs
node scripts/inspect-app-source.cjs
```

- 64 paired actual bestiary panels (8 regions × locked, paid-empty, paid-mixed, paid-all fixtures × two orientations). Candidate equals previous HTML after removal of only the observed portrait wrapper from positive-kill rows; locked and unknown exact; each known ID found exactly once with correct cell coordinates and present accessible name in original text, portrait ignored by assistive technology. Counterplay notes, source kill counters, paid unlock, region selection, state, RNG and all three existing artwork cache counts identical. Test fixtures only, never the owner's save/entitlements.
- 24 exact actual entire native world-frame pairs after returning from bestiary (Forest, Cave, Village, Abyss; 3 frames each in both orientations). Existing Huntress and mobs are the actual current models, not new source art. Existing bestiary regional-index PASS. Persistent 374 actual map/model/card references PASS, no recording/rebaselining. Actual portrait proof was inspected alongside the Forest and Cave models; the board intentionally uses only early Forest rows, not unseen creatures from late maps.
- Canonical source closure: 288 files / 244,594,606 bytes in this isolated candidate. Exact new static WebP is recognized as CSS asset; the provenance and generation script are authoring only. Actual `inlineDocument` embeds the exact base64 WebP, no local CSS URL. Portable-head test compresses and reconstructs the exact `@head` segment (736,427 bytes), embedded WebP unchanged. Complete isolated inline source length 245,841,826 bytes. Integrated release still has to build and verify all portable segments.

## Proof and limitations

`bestiary-portraits-proof.png` is a clearly labeled illustrative before/after comparison constructed from the *actual* paired native HTML entries and exact static sprite cells. The bottom is a controlled actual native engine crop from Forest, whose full frame equals the baseline pixel-for-pixel. The sample uses a separate synthetic paid bestiary profile (positive kill counts for some early creatures); no assertion about the owner's unlocks. In the actual menu an unseen creature has no new picture or tactical note. No screenshot of a simulated browser is represented as actual browser output.

The local Chromium executable in this container is a wrapper pointing to a missing executable; bundled Playwright binaries are also absent. The intended real-browser screenshot could not run. Native canvas/DOM tests and offline packaging verified; full CSS browser layout/accessibility tree, actual network timing and real iPhone are **not verified** here. Root should check published menu in actual browser as applicable. No FPS or native iOS claim. No source/commit/publication edits to the baseline.
