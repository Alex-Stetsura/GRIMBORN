# GRIMBORN 0.9.0 · 3D SOLO TEST.120 — Clearer development, unchanged combat rules

## The existing evolution path is now directly accessible during level-up

The existing optional one-recipe goal no longer requires leaving the upgrade screen for Pause → Arsenal. A compact, closed-by-default control lists only legal recipes (owned weapons first), actual base/evolved names and weapon ranks. The player explicitly confirms the single goal. The three already rolled cards, their order, RNG, run clock, existing stats and save stay exactly unchanged. Future levels use the original path mechanism, not a second system or an extra slot. No free weapons, automatic selections, additional rerolls, or altered stat/evolution caps. Trials and expeditions remain excluded.

## Spend earned gold from the result screen

A normal completed solo run with gold offers the actual selected hero's existing permanent class tree. No purchase occurs automatically; each existing purchase costs its actual rank price. Return to the exact completed-run summary from the shop without resetting or settling the run again. Leaving for the main menu clears the return action. Echo/trial/expedition paths remain separate.

## Mandatory Forest Guardian root objective: short actionable HUD

During the invulnerable phase the existing HUD now shows the remaining roots and straight-line distance to the nearest, or “РАЗОРВИ · E” when the existing interaction is actually reachable. Existing native root art, edge bearings, geometry, damage, HP, two-root requirement and all protection rules are retained. The audit exposed that the old generic bot sometimes stayed at exactly 67% Guardian HP because it never attempted the required root interaction. In a paired fresh Barbarian test with the root-aware policy, both real roots were cut at 1,831 s, then the Guardian reached 1,710 HP before the player died; the previous same seed stayed at 10,988 HP. In the paired prepared Barbarian seed that previously timed out with 10,988 HP remaining, the root-aware policy cut both roots at 1,856/1,857 s and won at 2,044 s with 142.12/215 HP, identical legal 660-gold ranks. This isolates an audit blind spot, not an engine failure or a reason to remove the shield.

## Real balance evidence and test reliability

The current published TEST.119 was audited on shared seeds 12659865 and 12764594 with a legal-input fixed-policy agent, Wanderer, three starting heroes. Fresh Forest 0/6 wins; fresh Cave 0/6 wins (the second map assumes progression). The agent learns nothing from future RNG and selects only real offered upgrades. Blade goal alone did not guarantee victory (0/2 vs 0/2 for those Barbarian seeds); one survival attempt lasted longer, one shorter. Thus there is no justification to apply a blanket damage or HP buff. With 660 gold actually spent using legal class buttons (three damage ranks, two regeneration, two HP, two armor), the fixed-policy Forest runs were 3/6 wins, two deaths, one timeout. Barbarian 1/2, Necromancer 2/2, Huntress 0/2; both Huntress deaths reached the final Guardian. The root-aware re-run separately resolves the one Barbarian timeout. Paid progression improves access in these paired runs, but does not guarantee success. No general balance or real-human victory-rate claim. All 22 runs and causes are in tests/campaign-legal-audit-results-119.csv.

The campaign audit wrapper repairs the old harness's missing browser base64/ImageData surface and actual modern upgrade-menu parsing, without touching runtime code. Its default Cave seed reproduced every previous result field exactly. Optional 660 budget purchases run through real class-shop actions, and a separate optional policy handles the actual Forest root objective via the normal interaction input when prompted. Root-aware scoring changes only while the real mandatory roots exist. This is automatic testing, not human play difficulty evidence.

## Verification

- 3,200 paired actual choice menus (10 heroes, 4 viewport profiles, normal and focused path settings) preserve choices/order, RNG call count, player and save. Another 30 actual hero/viewport checks and 500 future paired choices compare the direct level-up entry with the original pause route.
- All 10 class shops tested starting from an actual settled result, with one legal purchase, identical report on return, no additional reward or automatic purchase, no stale result link. Existing challenge and expedition paths excluded.
- Full regression, campaign/menu, economy, original goal and companion hint suites pass; all 374 pinned native original Forest/Cave visual checks unchanged. No new models or changes to combat, maps, boss properties, weapons, loot or reward formulas. The root HUD is presentation only: 20 actual hero/rate cases, 40 real root interactions, exact native Forest and Cathedral objective pixels and state across both orientations (except intentional HUD text).
- Physical iPhone/Safari still requires device testing.
