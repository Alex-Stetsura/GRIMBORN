# TEST.153 Fortress controlled contact and ordinary chain counterplay (retained .151 runtime)

Exact retained `.151` native runtime `gb-release-balance151`, manifest `8bb7113838bcf129ee0c9ef031a2078dcbdc197b5a06efeedc67f8d4e3b5b223` unchanged. Verified relevant combat, geometry, projection and Guardian source byte-identical current frozen root `.153`: `src/late-species.js`, `night-rules.js`, `enemies.js`, `player.js`, `engine.js`, `guardians.js`, `guardian-arena.js`, `fortress-siege.js`, `renderer.js`, `terrain.js`. Not withheld structural pilot. 114 native controlled cases one process at22/60Hz, actual player input/update, native movement and real terrain geometry; no teleport counterplay, no artificial damage, no actual iPhone or human performance claim. Controlled initial positions are intentional to probe repeated sources observed in earned Fortress routes; not proof every arbitrary dense combat arrangement permits escape. No source, defaults or stats changes.

## Ash Marshal ordinary body contact (Guardian)
96 controlled scenarios across two hero classes, both Wanderer/Warrior, all three Guardian phases, both rates. Actual native final Guardian spawned and arena active. No special attack forced; ordinary contact isolated. Native current visibility checker confirmed body visible in all scenarios, including 24/24 real accepted contacts. Actual death record in prior Huntress Wanderer route placed player and Marshal 23.3 units apart, so fixture uses that same distance:
- 24/24 initial stand at23.3 distance accepted ordinary contact (actual hit-time distance <27, visible, unblocked).
- 24/24 stand outside at28 did not take hit on probe frame.
- 24/24 initial26.9, actual player input moving radially away before enemy update, did not take stale contact after escaping range.
- 24/24 actual dash from26.9 did not take contact.
This supports meaningful current body-contact counterplay and no outside-range/stale post-player-update hit in these controlled scenarios. Not an inference that dying at23.3 in the prior crowded natural run was necessarily avoidable. The previously observed Guardian had 7.7% HP left when Huntress died, so no boss nerf follows from this.

## Ordinary Chain Overseer warned line
18 controlled scenarios, both classes and both rates. Real spawn and native 1.04s warning, tracks to ~.48s lock, then immutable line. Capture native renderer shows actual rounded capsule radius9 consistent with real `chainContact` geometry. Real 1.65s active life and hit-once behavior.
- 4/4 intentionally walking into active line accepted exactly one actual chain hit within native distance≤9 and unobstructed line. No multiply hit even staying for active life.
- 4/4 standing on original near side of line, 4/4 walking around actual open endpoint then crossing beyond line, 4/4 legal dash crossing active line all took zero damage. This directly validates existing DeathReview instruction (go around marked end), with genuine legal path and no teleport.
- 2/2 genuine wall cover blocked initially inaccessible warning.
No observed invisible warning/disconnected collision in these situations. Actual path choice is required; still allows designed pressure. No evidence that either fatal source is globally unfair or requires reducing damage/HP/cooldown. Do not prescribe standstill in dense actual route merely because controlled waiting on near side avoids this warning.

## Reproduction
`node gb-release-balance/tests/fortress-contact-chain-audit.cjs gb-release-balance151 gb-release-balance/results-151/fortress-contact-chain.json`. Full raw captures actual current hit positions/visibility/range/collision, movement mode/rate/phase and chain geometry. Final 114/114 controlled assertions pass. Runtime source hash unchanged.
