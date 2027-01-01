# TEST.139 candidate — selected-only regional quest art

A no-art-change loading adjustment, isolated from the main checkout. This does not claim FPS, CPU, timing, or physical-iPhone improvement.

## Startup audit and actual browser

The HTML references 254 external script paths; 111 are deliberately `application/grimborn-{guardian,motion,mob,recurring}` data blocks on TEST.139, not ordinary JS script execution at parse. The original source total (~240 MB) is **not** the initial network payload. A live cloud Chrome visit to `https://alex-stetsura.github.io/GRIMBORN/?v=139` verified the exact TEST.139 title, working opening, 254 script tags / 111 inert, and the actual loading gate when entering the Forest menu: initially the status ``Загрузка модели хранителя: Лес проклятых и местных противников…`` with Start disabled, then the status cleared and Start became active. Browser Performance API not exposed by the UI controller; local Chromium executable not present, the local HTTP server is outside cloud browser localhost, and installer CDN returned 403. No measured cold-start or transfer timing is claimed for candidate. Candidate native engine fixture exercises actual classic-script loader, not a physical browser.

| Data | Current .139 | Candidate |
|---|---:|---:|
| Eager script count | 143 | 139 |
| Eager raw source bytes | 32,482,477 | 31,104,180 |
| Eager theoretical gzip level 1 bytes | 19,511,530 | 18,576,084 |
| Inert regional source bytes | 207,514,531 | 208,893,053 |

Raw eager source reduced by 1,378,297 bytes (4.24%), theoretical gzip1 by 935,446 bytes (4.79%). These are file-size calculations, not observed network payload or time. Four original art files (1,378,522 bytes) are **byte-identical**, moved behind existing region selection gating; they are not removed from the game/offline bundle. Forest and Cave retain exact original display and require none of those four files. The four counts refer to the current branch; remeasure if combined with other work.

- Map 2 (Village): `village-witness-art` 948,221 B, both people, all 32 native frames.
- Map 3 (Swamp): `swamp-crossing-art` 99,111 B, winch and post.
- Map 5 (Cathedral): `cathedral-chime-art` 148,331 B, bell/rope/lectern.
- Map 7 (Abyss): `abyss-seal-art` 182,859 B, four states of native obelisk.

Only index's four exact `script src` tags are tagged with current known region/pack IDs; `src/region-mob-art.js` extends existing probes. All source image bytes, drawing, gameplay, saves/rewards, other loaders, and offline inliner are unchanged. Existing UI refuses start until both exact guardian/mob groups are ready. Failed requests retry only missing scripts, malformed fetched declarations retain existing reload-only path, while a cancelled map choice or hero switch never swaps the chosen map in the background. No new fallback art and no cache key changes. Other large eager assets still have wider dependencies (global/Forest recurring packs, journal portraits and cinematic assets especially); not rearchitected without tests.

## Verification

- `node tests/region-quest-art-lazy.cjs /path/to/TEST.139`: PASS. Four individual network-error and retry injections through actual loader, selected-only requests, one execution per script; back cancellation, another map selection, and hero switch while load is pending. All native hashes exactly equal baseline: 32 witness poses, 5 prop draws, 4 Abyss seal states, 4 full native world frames after real start, game state/save parity.
- `node tests/region-mob-lazy-delivery.cjs /path/to/TEST.139 --broken`: PASS. Malformed successful script completes fail-closed/reload, no double evaluation, previous selection cancellation.
- `node tests/style-reference-lock.cjs`: PASS 374 immutable actual native world/art references.
- `node tests/hero-motion-portable-runtime.cjs`: PASS exact inlined offline document runtime; all 10 heroes and 8 selected maps/play entry points, no script/network resolver.
- `node tests/app-install-manifest.cjs`: PASS stable app ID/start/scope, icon originals, portable excludes network install links.

## Merge only the scoped change

Apply `loading-delivery.patch` against the root candidate with `patch -p1`; this patch contains the four index-tag hunks, the four RegionMobArt probe additions, new regression test and this brief only. If other changes touch index, preserve all other hunks. Refresh the loader's content-hash script version using existing `node scripts/refresh-script-versions.cjs` and rebuild `play.html` plus `play-parts` using existing `node scripts/build-preview.cjs` **after** all combined changes. Re-run the candidate test with the exact base and native smoke/style; the test's byte accounting is purposely for this isolated change, and should be relaxed only with clear explanation for independent script/file additions. Deliberately did not publish or bump version.
