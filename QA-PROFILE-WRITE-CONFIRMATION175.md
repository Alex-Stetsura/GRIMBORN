# Ordinary profile write confirmation — TEST.175 candidate

## Reproduced defect and correction

Exact TEST.174 reference: commit `267f317e6818f4deade5441e6e10ef8a0ab0cc97`, tree `d29bdd0aa922432a9786fa24212c7123212a2f01`. The real ordinary `store()` treated a returning `localStorage.setItem` as proof of durability and immediately advanced its baseline. Result: in four modeled fault cases the actual shop button claimed “ПРИОБРЕТЕНО” despite dropped, superseded or unreadable post-write storage. A dropped victory write could subsequently be mistaken for an external profile conflict, preventing its ordinary retry.

Only `src/state.js` and `src/save-transfer.js` changed. The write now requires exact readback before acknowledging. If the previous source remains, a dropped write retains the earlier live baseline and enables retry; a differing observed snapshot (even an external clear or malformed raw) is preserved, rather than automatically rolled back or merged. Existing pre-write checks and warning remain. On post-write read denial for ordinary earned progress, the exact attempted snapshot is retained in memory as a possible source. A later source check can safely recognize either the prior snapshot or the exact attempted snapshot, while any distinct winner locks writes. The baseline is not advanced just because setItem returned.

For a **purchase** whose post-write read is unavailable, the in-session change is reverted according to the existing transaction contract, but the result is explicitly unconfirmed, not "gold not debited". It is unsafe to write that rolled-back session over a purchase that may have actually persisted. A distinct unconfirmed state blocks automatic writes, imports and further purchases, keeps the warning and a separately labelled recovery export (without that purchase). An explicit source-validated reload is offered; this does not change storage. Other-tab wins are left untouched. Recovery export still does not merge two sessions. A failed preflight before an attempted purchase is not confused with an earlier ordinary unconfirmed write.

No new save keys/schema, price, reward amount, gameplay, render, RNG or unlock semantic changes. Existing localStorage synchronous operation is used; there is no cross-tab atomic compare-and-swap claim, no actual Safari fault claim, and the fault adapter does not prove a real iPhone experienced this issue. A subsequent external change may occur after a successful readback; existing pre-write checks continue to protect observed distinct state.

## Test evidence

`tests/profile-write-confirmation175.cjs` uses real loaded index scripts, modeled storage and DOM, actual opening/shop/purchase buttons and existing controlled mandatory Forest Guardian hit fixture, not direct wallet/victory edits. Optional baseline invocation compares the exact pre-fix checkout:

- `node --expose-gc tests/profile-write-confirmation175.cjs <exact TEST.174 checkout>`
- Future regular smoke: `node tests/profile-write-confirmation175.cjs`

56 recorded rows: 24 before/after pairs (12 per view, portrait 390×844 and landscape 844×390) and 8 candidate-only fault cases (4 per view). All assertions passed. `tests/profile-write-confirmation-results-175.json` SHA256 `b618af999048a96b485b9b12efaeb621ef947f9f0cb5098b9c42588b3655157d`.

- Genuine bestiary purchase 777→677: old silently claimed successful acquisition for dropped writes; candidate retains original 777 and no ownership, explicit retry writes unchanged profile, repurchase accurately deducts once.
- Two real independent loaded shops: pending purse purchase (777→657) superseded in the critical section by actual second-tab bestiary purchase (677). Old falsely said purse acquired; candidate preserves actual winner byte for byte, reverts attempted in-memory purse, blocks writes and exports only the separate in-memory session. Explicit reload does not overwrite.
- Post-write read denied both with a genuinely stored purchase and a dropped write: old confirms success in both. Candidate no false ownership/ack in memory; no auto-save; save warning explains debit may have persisted, export labelled separately, recovery validation and reload only. No import may overwrite the unresolved result; a healthy reload sees exactly 677 or 777 depending actual stored result.
- Unknown stored purchase followed by a real new runtime's purse buy: exact stored 557, bestiary and purse, remains untouched through storage notification, attempted write, copy and reload from the original rolled-back session.
- Genuine Forest Guardian settlement, actual 937 gold and one campaign victory, under dropped and readback-unavailable adapters. Old known dropped write becomes stale; candidate remains retryable, retains earned memory, no replay/duplicated payout; confirmed retry writes exactly once and subsequent retry is no-op. A separate healthy reload retains 937 and one victory.
- Early ordinary post-write unknown before settlement, subsequent different memory profile (actual 937 reward), failed purchase while read denied, then either matching profile storage event + retry or no event/direct healthy purse purchase: both variants converge to exact real profile 817 gold, purse 1, one victory. Ordinary unknown source is recognized correctly; storage event alone doesn't acknowledge newer unsaved memory. Irrelevant settings event has no effect. Healthy post-write storage event stays ready.
- Legitimate second-runtime purchase after an ordinary unknown write: exact 837 winner (937 earned minus 100) protected; earned original session remains separately exportable.
- External clear and corrupt readback values preserved byte for byte (cannot falsely restore old data), corrupt original reload denied and rescue remains available.
- Healthy, thrown quota and pre-write read denial controls exact state, raw profile, gold, ownership, warning, write count in both old and new. Early ordinary-unknown-to-retry/purchase successful final profiles likewise exact.

Existing candidate tests separately passed: `save-recovery.cjs` (8 purchase pathways, genuine victory retry, corrupt/unreadable/raw preservation), `save-cross-tab.cjs`, `save-transfer-native.cjs`, `save-unsaved-export-native.cjs`, and `save-import-external-winner.cjs` candidate-only (explicit legitimate winner, clear, malformed, corruption rollback safeguards remain).

Candidate exact hashes:
- `src/state.js`: `018a212c2b27ea7a0769bd782f17db9cd271c449dfd2f3e7ed1e52ec9857c9d5`
- `src/save-transfer.js`: `2d5b0c296ebe8d329ccca4b867e58dd4d731d8427530290282aab2c5c9c088b5`
- `tests/profile-write-confirmation175.cjs`: `dcf2af20c0b9970a81f42e1082350797b51be9d15cfd71a3672a3671e0425911`

This is a fault-model correction, not a physical iPhone test or evidence of cross-tab atomicity.
