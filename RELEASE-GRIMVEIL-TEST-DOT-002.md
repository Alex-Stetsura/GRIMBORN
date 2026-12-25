# GRIMVEIL TEST DOT · 0.1.3-dot.2 · Забытый тракт

A finite opt-in solo expedition, separate from the existing campaign/survival mode.
From the compact menu: **Вылазка за Завесу → Начать вылазку**.

- Continuous walking, current class controls and combat, real map collision; actual bounded forest route west to the entrance. The entrance and damaged return chapel reuse the existing public forest stone atlas with different cloth openings.
- The explicit mobile action (or E) works near the corresponding object only: gate, three increasingly deep specimens, return, original camp. Markers guide the player. A boundary mist makes the finite route edge visible.
- Distortion only increases inside, at 1.3%/s on Wanderer (1.46/1.62 on other tiers), plus 8/15/25 for evidence. It changes ground shade/cracks, enemy density and durability/damage and directly drains HP after 40%, even through dash protection. Up to 12 existing enemies with distinct behaviors; all spawns commence beyond the viewport. No timed survival waves/Guardian/portal/economy/old encounter clock. Existing basic XP upgrades and class skills remain in the run.
- One crossing and one return. Find at least one specimen and deliver it to the original camp: the existing isolated Field Journal records the actual proof, specimens, peak corruption and best evidence per class; no currency or old campaign unlocks. Death/abandonment loses undelivered evidence. Duplicate interactions, fabricated proofs, another owner and coop cannot settle.
- Keep the selected normal-campaign map on leaving the prototype. Old save/settings/controls, old mode and field journal remain compatible. No new audio or private assets. Public base still has six live classes; this is not the larger private 12-class game.

## Verification

- `node tests/test-dot-expedition.cjs`: actual solo movement/engine, full cycle, duplicate guard, pause, stress spawn cap and offscreen, no time income or scheduled bosses past 180s, corruption through protection, death and abandonment, owner/coop, old saves, journal reload. Both index and bundled play × portrait/landscape.
- `node tests/test-dot-expedition-browser.cjs`: four actual mobile Chromium entries (index/play × 390×844, 844×390); touch interaction, collision-controlled walking, pressure HUD, pause, separate touch targets and text boxes, return and journal reload, zero page errors.
- `node tests/test-dot-expedition-balance.cjs`: 24 deterministic actual input-driven route runs with six live heroes across two orientations and 1 vs 3 samples, no player position/HP, kill or invulnerability injection. One sample: 27–34 s, peak 17–19%, all reach camp at 100% HP. Three samples: 46–59 s, peak 81–91%, all reach camp at 44–91% HP. Starter Wanderer only; real phone and human/final tuning not verified.
- Existing `test-dot-field-journal.cjs` and browser test regressions, including actual old survival/Guardian settlement and isolation. `mobile-controls.cjs` fixture now loads real edition config (baseline fixture previously failed before controls initialized); 4 layouts, safe areas, independent pointers and keyboard pass. No production control geometry changed.
- Rebuilt `play.html` from canonical `index.html`.

Prototype limitations: fixed small route and reused public enemies/architecture, evidence records instead of economic rewards; no human phone test, later story/world expansion and difficulty tuning.
