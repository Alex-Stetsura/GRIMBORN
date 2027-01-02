# TEST.166 combined release gate

Exact TEST.165 baseline `f41c366249b78e24c8406f49259cb778cceebddf` / tree `9c516bf366e16f8c77dcf470e3b4cdf5e1431819`. Three scoped source changes integrated: the Swamp ordinary replay; intro page suspension; displaced Bone Prisoner lunge. No art, new music, shared economy, player stats, primary rewards or new assets. The previously withheld visual reserve is not integrated.

- Actual native Swamp 390×844 22 Hz and 844×390 60 Hz: 16 paired checkpoint comparisons, six other-mode comparisons, ten negative settlement cases; journal 0→1→2, real path and redirected landing, actual gold 95/170/127/95 exactly matched the existing mechanics. See `QA-SWAMP-CROSSING-REPLAY166.md` and `tests/swamp-replay166/summary.json`.
- Modeled real intro start/RAF: 16 paired lifecycle rows and 166 paired uninterrupted logical frames; visible skip/normal start exact, hidden start prevented. `QA-INTRO-BACKGROUND166.md`.
- Actual Bone Prisoner 40 rows (20 pairs), 12 exact unaffected pairs, eight corrected displaced cases; actual Gust effect and ordinary damage unchanged. `QA-PRISONER-DISPLACED-LUNGE166.md`.
- Previous Necropolis candidate-only native fixture rerun against both the exact TEST.165 and combined tree in both orientations. JSON output byte-identical per orientation, including all eight checkpoints, three other-mode traces and four negative cases. Previous audio candidate-only suite 33 rows PASS.
- Combined release smoke: 58/58 groups PASS, against exact TEST.165. Offline preview: 93 parts / 260 exact modules, decoded 245156364 bytes; inline SHA256 `8fcec61b4cb36f51c1d077db05069d695ebccf5459cdaabad4ca12d7230d8252`; deterministic, exact shell and standalone boot, missing-part fails closed. Results archived separately.

All tests are native engine/model fixtures, not a physical iPhone or complete organic playthrough. Actual public entrypoint verification is separate after deployment.
