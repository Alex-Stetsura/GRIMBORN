# TEST.171 — signature targeting respects the visible viewport

Baseline: TEST.170 local commit `c040d80d455f1f1600f8e7c2391c7e40695f5099`, tree `72616b238c1b22b7070a63d0ab4603f7898f1497`.

Malkar's optional Second Knot archetype has an earned in-run technique
"Поперечная нить". The technique searches for a second target at least
45 degrees from the ordinary target. Its old centre-in-layout-viewport
predicate did not use the already implemented visual viewport/body
intersection. In a horizontally clipped layout the ordinary primary
correctly chose a visible body but the technique spent its charge on a
wholly hidden second body.

Scope: keep the original centre bounds, line-of-sight, eligibility,
range, cost, cooldown and selection order, additionally require the
existing visualCombatBody predicate in signature screen checks. Full
viewport behaviour remains unchanged. This does not alter physical
area effects, existing projectile/chain flight, Malkar primary/echo
implementation or any character art. It does not assert an iPhone bug
was reproduced on an actual device.

Proof: `node --expose-gc tests/signature-visible-target.cjs <old checkout>`.
The actual engine is loaded via the ordinary source-entry regression
harness with modeled visualViewport metadata. An ordinary Malkar run
selects the actual Second Knot archetype, an offered rank-8 signature
card (controlled legal weapon/passive-rank fixture), and charges by
native Compass fire. Native automatic attack resolves a clear legal
terrain target fixture; no mocked hit or forced signature charge.
Both 390x844 and 844x390. Each orientation has six paired scenarios,
including restored and partial-body cases; source state, profile,
range and base damage unchanged. Exactly four of twelve pairs change:
- Hidden second body: prior 10000 -> 9989.6 HP and signature consumed;
  fixed 10000 HP, charge remains live; primary 9986.870728 -> 9983.1676
  because the unconsumed technique no longer taxes the primary.
- Hidden closer second body plus visible farther alternative: prior
  hidden 9989.6, visible alternative 10000; fixed hidden 10000 and
  legitimate visible alternative 9989.6, same primary and charge use.
- Full viewport (two cases), partial body and restore exact in both
  orientations (eight pairs).

Full twenty native signature-path regression and thirty neutral
choices matched the exact prior output byte-for-byte, 17 direct cost
checks. Existing native visual viewport aim test passes (including
unchanged chain propagation and projectile after clip).
Results: tests/signature-visible-target-results-171.json SHA-256
be0e511dc954d1dd39a1ba1d0cd94d04eecce362ade81e0cfb76c3967c40dd70.
All-signature exact prior/candidate JSON SHA-256
4d9a49e8f597abd36a957283409d5fea33e625661bd58b689ac6ccff5a9f4fca.
Physical iPhone/Safari and actual device viewport behaviour remain
unverified.
