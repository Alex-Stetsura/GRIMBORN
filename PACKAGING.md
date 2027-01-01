# GRIMBORN: source atlas and offline preview packaging

Canonical browser entry remains `index.html`. The boss art renderer is
`src/boss-art-v2.js`; its palette/RLE declarations are loaded in original
order from `src/boss-raster/` immediately before the renderer. The manifest
records frame counts and content SHA-256; it is not a browser dependency.
Rendering still decodes individual poses lazily into the same native bounded
LRU and per-atlas decoded cache. No sprite pixels are regenerated.

## Future monolithic art updates

1. Reconstruct the exact raw source expected by the art tools:
   `node scripts/split-boss-art.cjs --join ../boss-art-monolithic.js`.
2. Work on that monolithic file. After completion, import the new source:
   `node scripts/split-boss-art.cjs --source ../boss-art-monolithic.js`.
   Use the current joined source as the art base so other already accepted
   models are not lost. The converter validates each palette/RLE pair,
   preserves frame/declaration order, and writes deterministic frame-boundary
   chunks under 4 MiB. It removes only obsolete generated manifest files.
3. Run `node tests/boss-raster-packaging.cjs <exact-monolithic-baseline-dir>`
   for a pure packaging comparison (same art source, no art revisions).
   For individual guardian tests, old unsplit file paths continue to work.
4. Commit the core, manifest, all generated chunks, and changed index together.
   Upload small files separately if the transport has a per-request limit.

## Offline distribution

`node scripts/build-preview.cjs` produces `play.html` plus the local
`play-parts/` folder. Keep both together. The shell uses ordinary local script
tags (not fetch), bundled MIT fflate, and an exact inlined document compressed
by stable source-module segments. Payload files are assigned to deterministic
64 logical buckets; an unrelated code edit no longer invalidates all payloads.
All four local CSS files and their WebP/SVG images are included in the payload.
No source directory or network is needed to open the portable bundle.

`node scripts/build-preview.cjs --standalone ../grimborn-standalone.html`
produces a true single-file export for sharing through Library. Do not commit
that large export to the repo. All generated repository payload chunks are
under 4 MiB. Keep all chunks and manifest with the shell in the same version.

`node tests/portable-play.cjs` verifies deterministic gzip and fflate
decompression of each segment, exact local CSS/image bytes, actual loader script
behavior for both distributions, missing-part rejection, and bucket reuse on a
single-module change. The standalone export still uses one exact gzip payload.

## Home-screen web app (not a native iOS app)

The canonical HTTPS entry is https://alex-stetsura.github.io/GRIMBORN/.
Export the progress code from Settings before adding this site to the iPhone
home screen from Safari (Share → Add to Home Screen; choose Open as Web App
if offered). Open the icon and restore the code if the saved profile differs.
The standalone web app may require internet to launch or receive updates; no
offline service-worker cache is registered. Native iOS packaging, signing and
physical-device verification are separate requirements.

The offline HTML exports intentionally remove the manifest and Apple touch
icon links. The inliner marks these copies as portable so Settings points to
the canonical install target rather than advertising installation of the copy.
The portable archive itself does not need network access for gameplay.

## Local source closure for a future app wrapper

`node scripts/inspect-app-source.cjs` prints a deterministic JSON inventory
of the canonical local runtime (entry, scripts, styles and their assets,
manifest icons, and the two dynamically loaded Guardian/recurring
registrars). Each entry records its exact byte count and SHA-256. It checks
the current deferred hero/Guardian/recurring/mob manifest group contracts and
fails if required files or registrars are missing or mapped incorrectly.
A new literal script-element loader or unsupported source structure requires
an explicit closure audit rather than silently dropping dependencies.

`node scripts/inspect-app-source.cjs --export ../grimborn-app-source` creates
a new **external** directory containing only those checked runtime files and
`app-source-manifest.json`. Every copied byte is checked against the manifest;
existing targets and paths inside this checkout are refused. Do not commit the
exported game a second time. This is a source resource package for a potential
local WebKit wrapper, not a signed iOS application, not an installer and not
an App Store release. No Mac/Xcode or physical-device validation takes place.
The local app wrapper still needs its own build, signing and real-device
storage/graphics/audio/gesture acceptance before distribution.

`node tests/app-source-closure.cjs` verifies deterministic export and failure
cases on a small synthetic tree; `node tests/app-source-closure.cjs --actual`
also checks the full current canonical source without duplicating it.
