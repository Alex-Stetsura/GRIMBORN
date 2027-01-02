# TEST.170 candidate — Forest Guardian root sever feedback

Exact source reference: TEST.169 commit `aa049aca5b14c17b1a660e5dbd7f68e9d558f730`, tree `93e302870a9e0a37c95426fc5c5388a61ab87bff`.

## Problem and narrow design

The Forest Guardian's first transformation requires destroying both native root objectives. `hit(root,...)` enters `GuardianTransformations.hitRoot` before the ordinary impact sound, and interacting with a root dispatches `guardian:rootCut` from the exact same `cut` routine. Neither action previously produced a root-specific sound. The player received a warning and toast, but the committed physical objective was audio-silent, including the final sever which restores damage to the Guardian. Existing normal weapon casts and all other audio still worked. `src/guardian-transformations.js` is unchanged.

One listener in `src/audio.js` responds to this existing committed event only while alive gameplay has a real cut/dead Forest root (as present during the actual dispatch). Each first sever uses the game's original dry bone/leather Foley bank; a final sever **starts with a low stone material release** and follows with the distinct snap/rustle. It reserves the decisive source first, so even one available priority voice identifies the final sever. Remaining source reservations obey the existing 24 shared voice cap, priority and cue-window gates, attenuation, pause, independent SFX mute, saved volume and running AudioContext. No new PCM bank, oscillator, music composition, timer, renderer, root damage, range, loot, RNG, state or save change. A partial arrow hit intentionally has no new objective cue; the base weapon cast remains unchanged. Rejected damage into the protected Guardian, ignored/past interactions, render and relocation do not dispatch a cut. No decorative geometry.

## Native paired evidence

`node tests/guardian-root-cut-audio.cjs --compare ../exact-169`

This test runs the real `index.html` source with WebAudio/DOM stubs, actual native source mechanics, controlled threshold damage, original legal route geometry, actual native `updatePlayer` walking and E interaction, and actual `updateWeapons` auto firing + swept `updatePlayerShots` arrows against the root. Both orders (arrow then E, E then arrow), 390x844 and 844x390, 22 and 60 Hz, SFX muted and enabled, give **16 normal pairs /128 exact checkpoints**. Both ordinary orderings generate three actual arrow casts, including two partial hits without new root feedback, then genuine root sever. The second root alone restores actual ordinary Guardian damage; the first has no effect on the existing damage gate. Neither award nor state changed. The accepted root receipts, render command hashes, complete sampled player/root/shot/effect/save/economy state, RNG draw count, actual fixture storage and all non-root audio source graph hashes are exact between both builds. Old root-specific source count zero, new 2/3 first/final when enabled and zero muted. Pausing while near the objective, actually trying E, then resuming does not produce a root event while paused. After both roots are cut, redundant interactions, repeated hit attempts and repeated render never replay a cut cue.

Two additional paired **audio-only flood fixtures** create native attack/impact/hurt graph calls at a single simulated audio-clock instant (not fabricated accepted gameplay damage), followed by an actual root cut after legal walking. Baseline 20/23 graph voices; candidate 22/24. With exactly one remaining shared slot after an existing Guardian warning, the real final E cut reserves only the 650 Hz low stone source; the decisive release does not disappear in the simulated saturation, while the other layers are dropped as designed. One shared PCM buffer per context (2 across 2 viewports) unchanged; no new resource allocation beyond reserved ordinary source nodes. All original native root receipt coordinates/time and progression remain exact, no mute/cap bypass.

The result JSON is actual source/graph evidence, not a physical iPhone test, WebKit audio listening, human gameplay, real crowd performance measurement, or an external recording. `tests/guardian-root-cut-audio.cjs` alone runs the candidate-only regression; `--compare` runs a supplied exact baseline and compares all rows after excluding only expected new sound data.

Existing audio/material/region cue tests, music transport, all 20 real native Guardian-root barrier cases, native portal sound, and native gold altar/weather sound suites pass against this candidate. No prior held rendering reserve or other game's assets included.

Final files:
- `src/audio.js`: SHA256 `eef4bf90ca8b0dda6b0731db82dd9159f916f1f155fb697c7b56fdb422a17d67`
- `tests/guardian-root-cut-audio.cjs`: `42fdf28b1558856f3cf3715daa4714b074a54b02b97a89d89a043727a5e411dc`
- `tests/guardian-root-cut-audio-results-170.json`: `4632a995924c42408af4c177db3a70f2837c1a16aec7b161381fbdb8e30bd896`
