# TEST.168 candidate: meaningful trial completion receipts

Baseline TEST.167: commit `8a281b618b7d543c0f85c0330a0e773d63d5f3a2`, tree `6aaa595066ce76688c6b1f93fe27bd0362da6580`. This is a limited completion-feedback improvement, not eight new replay routes or a new combat system.

## Why this matters

The seven existing ordinary trials had specific gameplay goals worth replaying, but the result panel often collapsed all their real counters to «ИСПЫТАНИЕ ПРОВАЛЕНО». A final victory with 149/150 actual ordinary kills, one missed wave deadline, or successful guardian defeat with eight of nine required earlier bosses gave little actionable feedback. A completed count followed by the player's death could look like a trial success. The player also could not distinguish a repeated completion with an already-owned reward from a first completion.

## Candidate

- One pure result-only helper in `src/challenges.js` and one call in the already existing trial result paragraph in `src/ui.js`. No new screen, menu button, geometry, currency, timers, assets or gameplay rules. Formatting is compact plain text with the existing result styling.
- The result names the specific trial, preserves the real settled win/failure heading and reward title, and explains exact achieved vs required progress: actual dash count; real earlier boss kills and single-weapon condition; no-heal restriction; first uncredited wave deadline; timely ordinary kills; distinct weapon evolutions; measured low-HP seconds. Shows actual final Guardian/finish state, death vs exit, and does not claim a deadline was missed before it elapsed.
- Example exact actual markup after a final victory with 149 qualifying ordinary kills: «Кровь ста пятидесяти / Обычные враги: 149/150 · до 10:00 (срок истёк) / Хранитель побеждён.»
- Example eight earlier bosses and already-killed Guardian but unfinished trial: «Волновые боссы: 8/9 · условие одного оружия соблюдено / Хранитель побеждён, финальная победа не засчитана. Выход из забега.»
- New earned reward with real storage write failure: «Награда получена в этой сессии, сохранение не подтверждено.» Actual reward transaction and old profile warning unchanged. Already-owned reward: «Награда уже открыта. Повторная награда не начисляется.»
- Existing live HUD, pause, trial selection and Guardian Echo remain unchanged. No save schema, counters, state transition, reward probability, payout, enemy, lore, unlock, RNG or combat/farming change.

## Reproducible focused QA

`tests/trial-summary-detail.cjs` loads the complete real index scripts, uses actual generated trial button handlers and native run/settlement/analytics/return paths. Deterministic DOM/storage harness, controlled clocks/HP, dash cooldown/requisite weapon ranks for focused receipts, actual enemy spawns and kills, actual dash and accepted evolution events, actual fatal damage, actual final Guardian and required parts death. This is not a full earned trial route, rendered screenshot, or physical phone test. Existing suite has separate full earned playtest evidence.

```sh
# Exact old/new paired comparison on the frozen baseline:
node tests/trial-summary-detail.cjs --root <baseline> --source-dir <candidate src> --compare
# Integration installed candidate tests:
node tests/trial-summary-detail.cjs
```

Paired PASS, 42 rows (21 scenario pairs at each of 390×844 and 844×390): 36 ordinary trial pairs (all seven goals and failure/success, repeat reward, exact early exit, save write failure and real retry) and six out-of-scope result pairs (ordinary campaign, legacy missed Echo, equal exit Echo in both orientations). Across all pairs exact gameplay/outcome state, analytics, RNG, persistent bytes and write count. Only existing trial paragraph changes; remaining summary HTML byte-identical in every ordinary trial pair. Ordinary campaign and both Echo scenarios full summary byte-identical. Native live trial selection and status exact. Analytics/back return keeps exact summary without new writes or RNG. Actual storage denial verified no durable reward, then native retry persisted same earned reward. `tests/trial-summary-detail-results-168.json` holds actual old/candidate result text for each row.

No cloud timing calibration, physical iPhone/Safari, browser layout or complete earned routes claimed. No held rendering candidate included.
