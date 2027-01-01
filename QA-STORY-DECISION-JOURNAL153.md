# GRIMBORN story choice journal — isolated TEST.152 candidate
Baseline exact commit `2134fc6`. Runtime only `src/story-consequences.js` and `src/story-ui.js`: read-only journal projection of real existing Edric/Leya choice flags; existing card aside and journal reflection. No new save field, new reward, forced choice, scene, button, menu, or changed canonical story/ending. No other game or art.

## Final PASS
`node tests/story-decision-journal.cjs ../gb-release-story-reflection-baseline /tmp/grimborn-story-decision-journal` — 6 paired actual index-runtime cases at 390×844 and 844×390, all three actual ending selections after true controlled Guardian. Both Edric and Leya rescue/leave outcomes tested; skipped/unchosen/unlocked legacy journal exact; actual reread and choice; actual physical helper walk or solo echo defeat; expired help/retired echo/foreign-owner kill remains unresolved; exact baseline player HP/inv/position, gold/kills/gems and durable save; storage quota failure correctly labeled unsaved, retry persists, reload reflects actual records; all 8 canonical arrival/clear, personal Malkar memories and three ending text/data exact, actual final-choice/epilogue panels byte-identical to reference. Established fixed ending remains unchanged while a previously pending decision resolves afterward. Controlled proof, not a whole organic campaign or physical-device claim.

Initial fixture failure preserved `/tmp/gb-story-decision-journal.log`: helper walking continued from actual <28 collection to <27, one extra .04 update; baseline diagnostic event inv2, final1.96. Corrected fixture stop at real radius28 and asserts exact event and final2; final PASS `/tmp/gb-story-decision-journal-2.log`. Runtime unchanged throughout retries.

Existing unrelated regressions PASS:
- `campaign-story-ui-solo.cjs` (three viewports, real first Guardian clear, journal and ending guards)
- `story-consequences.cjs` (three viewports, actual helper, curse attack/death and no gold/XP/kills)
- `story-consequence-retry.cjs` (both IDs, retire/retry, wrong owner, actual solo defeat, persistent quota recovery, no repeated spawn/reward, legacy resolved)
Logs `/tmp/gb-journal-*.log`.

## Proof and limitations
Actual runtime captured journal HTML (pending, resolved, unsaved, ending-pending, reload) and results JSON: `/tmp/grimborn-story-decision-journal/`. For example `390-0-two-pending.html`, `390-0-both-resolved.html`, `390-0-ending-pending.html` and `results.json`. A standalone Chromium fixture screenshot was attempted but local Chromium executable is unavailable (`/usr/bin/chromium` points to missing `/usr/lib/chromium/chromium`; bundled Playwright browser absent). No screenshot fabricated or claimed; actual runtime panel HTML is the proof. Browser/live iPhone still pending.

Exact integration patch `story-decision-journal-152.patch` (2 runtime files + new integration test). Parent handles version/cache hashes and publication after shared checks.
