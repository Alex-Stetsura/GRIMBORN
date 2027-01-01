# GRIMBORN .156 — Abyss expedition replay candidate: WITHHELD

Exact base commit 29aea48f78e014fa8c8a44657bc9eb1e2df0ef29 (tree 7a3f1f4d66b0aed51361976c44a2a9fcf62c6652), archived read-only. Source candidate modifies only abyss-echo-trail.js and expedition.js. No root changes, no release. No physical iPhone test.

Necropolis already has alternate eastern/western crypt expeditions from TEST.148, alongside ordinary timed burial flame/bypass and authentic epitaph→royal ritual seal. A third crypt route would duplicate these; no Necropolis edit.

Abyss existing original echo expedition only used the eastern chain. The odd-successful-return western route uses real runes in cells (-2,-1), (-2,-2), (-2,0); second relay across the next cell's southern bank of the actual bridge at (-1200,-438), ~655u from second rune rather than ~290u. Genuine clear-gated existing ledger expeditionAbyss.clears; old/missing/zero/even plus invalid geometry fallback original. Both bridge lanes ±44, legal radius12/15 and clear connectors, existing world terrain untouched. No new mechanics, art, reward, enemy type, delay, damage, timer, unlock, save field or ordinary boss rule. Existing normal/risk decisions and delays3.2/1.85s unchanged. Existing first route still independently available after an alternate success.

## Native controlled movement (PASS)

Native Canvas 390×844 22 Hz and 844×390 60 Hz. Sequential actual keyboard E interactions, walking with legal directional input / updatePlayer / Expedition.update, no teleport, unchanged hero speed and stats. Ordinary enemy actors actually spawn but AI/combat deliberately not ticked here: real echo-body contacts and damage active. On each orientation direct retracing of the western second bridge incurs two accepted echo hits (175→about167.3 HP), while separate physical outbound/return lanes avoid hits during both relay loops. One actual later extraction hit on western risk in both frequencies; safe extraction remains interactive, not automatic. First/even routes and 8 ordinary map starts + other 7 expeditions paired exact serialized traces and native pixels, same seeded RNG, no new RNG call in route selection. After an extra candidate-only abort, test initially observed an expected run serial mismatch; harness now performs matching baseline abort, no production changes and parity passes. Original existing Abyss expedition suite PASS both orientations, including body alpha, swept collision, wall protection, sample gaps, cooldown/history bound, native state and settlement.

| Hz | route | old walk (u) | new walk (u) | old s | new s |
|---:|---|---:|---:|---:|---:|
|22|safe|5498.02|5265.52|77.27|73.77|
|22|risk|7383.43|7281.18|103.68|101.86|
|60|safe|5491.20|5265.60|76.35|73.22|
|60|risk|7378.80|7281.60|102.62|101.27|

Real sequential returns, old/new ledger and award parity: first safe56, first risk62, repeat risk22, repeat safe12. Death/abort/timeout preserve gold and clear count; export decode exact. Existing first route native image comparison and controlled route boards are actual generated game frames plus chart from sampled world positions, not concept art or iPhone.

## Actual earned normal combat (PASS, single predeclared seed)

Existing real engine fixed controller update(.04) with AI, combat and legal auto-target, movement, dash, normal upgrade choices. Predeclared Huntress Wanderer default, echo-aware seed12345678, one initial successful original expedition then single pair safe and risk from exactly same serialized genuine odd-return save. Reconstructed historical legal profile from independently verified complete TEST.156 campaign audit archival SHA 4ade83dffb69e1a3df45c7e3293acd2987c375f0ad59ebdac87ca81d65a32fbd (abyss-earned156.json), whose pre-Abyss lineage used actual Necropolis victory SHA ad50db57d45026e26541ad688aab5378d1d5a634e2b24a0f04b97c159665b0cf. Recorded earned campaign unlocks through map6, reconstructed lawful 5460 accumulated income including prior consolation, matched exact historical UI purchase list5390 and selected existing earned Silent Bell via native menu. Reserve70; first Ember not earned, no new stat or unlock mutation during run. Native initialization 199.453125HP, damage32.7961025, speed91, rate.31, range240. Actual full AI route first61.56s/58 kills/level3, reward56→126, existing ledger clears1. Exact serialized save reloaded on all four pairs.

| | old | new |
|---|---:|---:|
|safe seconds/kills/level|61.56 / 58 / 3|54.20 / 59 / 4|
|risk seconds/kills/level|79.28 / 77 / 4|72.08 / 86 / 5|
|safe min HP ratio|1.000|.969|
|risk min HP ratio|.978|.962|
|safe gold/ledger|138 / clears2 risks0|138 / clears2 risks0|
|risk gold/ledger|188 / clears2 risks1|188 / clears2 risks1|

All four actual runs successfully returned and ended full HP, echo-aware controller avoids all accepted echo contacts. No retries, no balance claim beyond this one seed/hero and no physical iPhone claim.

## Predeclared native performance: FAILED (withhold)

3×48 paired warmed native canvas render+Expedition.status calls per orientation/graphics setting at actual second relay reached by controlled legal walking; same state frozen for each block, automatic density fixture, not real FPS. Gate pooled median<=1.10 and p95<=1.20, each block median<=1.15 and p95<=1.35. Startup 60 paired calls incremental median <=3ms, incremental p95<=5ms (PASS +.027/.121ms portrait, +.025/.035ms landscape).

| viewport setting | pooled median ratio | pooled p95 ratio | result |
|---|---:|---:|---|
|390×844 high|1.049|.994|PASS|
|390×844 low|1.025|.818|PASS|
|844×390 high|1.169|1.214|FAIL|
|844×390 low|1.190|.962|FAIL|

Every landscape median block exceeded 1.15. No timing reruns, threshold lowering, rescue or publishing. The additional route computation is only menu/start and tiny; existing per-frame rendering code is not altered beyond conditional status label.

Read-only source attribution from identical paired relay scenes, single render call counting (no retiming): both have exactly 6 native visible terrain objects (2 rifts, bridge, column, obelisk, rune) and 8 total ordinary actor spawns. Western relay lies near first shard, which is within view; old first shard is not. Landscape visible enemies1→2. In automatic-density logical 422×195 state the native drawImage calls high25→34 (256×256 tile images10→15, 192×192 sprites3→5), low24→31 (128×128 tiles12→17). Portrait high31→34, low29→32, enemies2→3. Counts show scene content is different, not a new loop or terrain count; rendered tile coverage and first-shard/enemy visibility contribute extra draw calls. This is observation of source work, not a causal CPU decomposition or proof of a generally inefficient existing renderer. No change recommended to current live .156. Candidate held.

Raw timings, actual paths, rendering counts, five organic JSON, screenshots and scripts in tests/abyss-expedition-variation-157/; candidate test entry points abyss-expedition-variation*.cjs. Original live release remains untouched.

Repository archive location: `tests/abyss-expedition-variation-withheld-156/` retains source-only patch, raw JSON and original isolated test scripts. Apply patch and restore original test script locations only in a separate exact .156 checkout to reproduce; patch is NOT applied to this release. The comparison images remain in the isolated QA work area and are not shipped.
