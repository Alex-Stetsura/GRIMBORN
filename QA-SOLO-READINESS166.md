# GRIMBORN solo release gate, evidence at TEST.166

This is an inventory of actual verified evidence, not an estimate of percentage complete. Baseline `9bc2281834a6bf79023ac4ee54a6ed2da860abf1` (tree `0ba5d4853507a16ea29d78131532439787ea7adb`). Current public ordinary entry was verified in desktop Chrome. No physical iPhone or native iOS release has been verified.

## 1. Visuals, motion and sound — still open

- Stable reference: actual Forest/Cave, detailed stylized Huntress; 374 existing RGBA reference checks (`tests/style-reference-lock.cjs`). A matching hash proves the originals have not drifted, not that every newer model fits.
- Native ordinary weapons, bosses, heroes, NPCs and map-specific assets are present; specific visual corrections use real in-engine before/after rather than concept art. No primitive geometric art substitutes; preserve truthful hazard geometry.
- The accepted material-based candidate reserves and the rejected thin knot remain documented in `QA-VISUAL-RESERVES164.md`. Do not rebaseline or waive a failed performance gate. An identical-source control can fail in cloud timing; this is not reliable proof either of candidate overhead or of smooth phone performance. First real-device comparison should measure the approved visuals and scene clarity with stable settings. No new render reserve in TEST.166.
- Original soundtrack and effects have distinct map ordering and soundscape; current score/audio transport checks are functional, not a subjective phone listening result. Test interruption, return, mute, upgrade and boss/altar sound on actual iPhone.

## 2. Content and replayability — strong foundations, not closed

- Eight zones, each native Guardian and ordinary enemies, progression, existing quest/event/expedition/trial/Echo paths, independent primary rewards. Snapshot tests exercised all eight chapters, Guardians and alternate modes; no evidence every complete run feels fresh to a player.
- After genuine first clear, seven maps have native ordinary alternative replay decisions: Forest crossing, Cave echo, Village debt, Swamp chain/bank, Fortress aid, Cathedral naves and Necropolis royal retinue. Know which action is actual, not just text. For late-map improvements, preserve real route/terrain, existing rarity and payout once; avoid repeating cosmetic variants. Abyss alternative not yet in TEST.166; prior structural/expedition proposal was withheld and is not existing functionality.
- Full earned Huntress progression archived at TEST.156 (see `QA-ABYSS-EARNED156.md`, `QA-NECROPOLIS-EARNED156.md` and earlier stage records): actual eight clears, first Cathedral defeat then successful recovery, Abyss 33:19 victory, all 3 final-choice options accessible. This is a demonstrated reconstructed earned route under earlier source, not a new complete human/device run. End-choice and save/settlement regressions must remain exact.

## 3. Balance and earned unlocks — still open

- TEST.156 fresh baseline on Forest: Barbarian Wanderer won 30:55, Warrior died 20:37; Necromancer Wanderer died 32:26 and Warrior died 17:12; one matched seed/automated legal strategy per class. Not a general buff/nerf result. (See `QA-STARTER-WANDERER156.md`, `QA-STARTER-WARRIOR156.md`.)
- Actual fresh Malkar, Arachnid, Herald and earned Huntress and Knight paths have been sampled; legal acquisition of the Judge key, Berserker, Cursed Knight and Morbius is archived. Witch no-heal trial failed on previously sampled earned low-investment routes; no actual unlock shown by those runs. A genuinely different legal progression strategy is a valid new test, not permission to force the key or award a hero.
- Cursed Knight and other locked/available roster cards, native attacks/effects and hero traits have controlled runtime proof; actual available card pools and expected upgrade acquisition still need cross-class/late-mode play tests. Fresh Barbarian's TEST.162 ordinary campaign stopped at Cave (22:10), while earlier earned Huntress reached final chapter. No class-wide conclusions from a single seed. Separate difficulty, permanent spend, choices, actual evasions and contact/hazard deaths.
- For each concrete defect, reproduce with real accepted action / native event / exact unaffected pair rather than only modifying a numerical diagram. TEST.166 corrected the Bone Prisoner obsolete committed movement after accepted displacement; ordinary attack and legal early re-aim unchanged.

## 4. Technical and packaging — physically unresolved

- 58/58 TEST.166 combined release groups passed; portable 93 parts /260 exact modules, decoded 245156364 bytes; controlled error paths fail closed. Browser entrypoint public verified splash, loader, real ordinary start, intro, HUD and pause; no game-source JS errors. No WebKit or physical iPhone claim.
- Actual source closure current: 287 files /244078371 bytes including 13 deferred hero-motion IDs, 27 Guardian parts, 6 recurring pairs, 69 mob packs and both dynamic registrars. Exact standalone source export rehashed independently. Compared TEST.153, same paths, 28 changed files, +33416 bytes. This is prepared web source, not an .ipa, a signature, installation, App Store submission or phone validation. `scripts/inspect-app-source.cjs`; fixture and actual tests passed.
- Real phone matrix still required: vertical/horizontal, High/Auto/Sharp resolution and FPS under actual crowds, drag without viewport/scroll jump, two-finger Malkar dash/ultimate, interrupt through app/call and during intro/upgrade, background audio, death reward and save reload, export/import, install web app/home launch. Test native app only when actual macOS/Xcode, Apple credentials/signing/device are available and approved.

## 5. Final quality and release — open

Do not call 1.0 complete by counting versions or QA files. Each criterion needs visibly correct play, no material regression, and honest device validation. Keep MAIN on the last verified revision while experiments are isolated. User-facing release notes distinguish live features, withheld visual variants and tests. Multiplayer is explicitly outside this solo phase.

Follow-up on the same exact baseline, after the initial inventory: `QA-WITCH-EARNED167.md` records one genuinely earned new no-heal route using the prior failed Knight profile and legal permanent purchases; it won at 34:29.52, with zero absolute HP recovery and native persistent Witch unlock. Actual short ordinary Witch selection and coven activations followed. This closes the missing acquisition evidence for Witch, not the broad balance gate. The source/game was not changed to force the result.

## Follow-up through the verified TEST.168 release

- **Content:** all eight ordinary chapter replay decisions now have native
  distinct actions, genuine clear-gated starts and final-win lore-only
  records. Abyss is the last chapter added (`QA-ABYSS-GATES-REPLAY167.md`),
  not the previously withheld alternate structural expedition. All seven
  ordinary trials now explain the actual goal/counter, deadline and outcome
  (`QA-TRIAL-RESULT-FEEDBACK168.md`). The ordinary bestiary shows existing
  model portraits only for discovered enemies (`QA-BESTIARY-PORTRAITS168.md`).
  These are not a claim that every chapter has sufficient long-term variety.
- **Balance:** the first genuine Witch entitlement was earned by an actual
  no-heal route (`QA-WITCH-EARNED167.md`). The subsequent separate ordinary
  Wanderer Witch run failed at 27:36 (`QA-WITCH-FULL168.md`), without forcing
  choices or altering class stats. The release gate remains open for all
  classes and difficulties; evidence does not justify a blanket adjustment.
- **Fair play:** displaced regional rushes no longer deliver a hit outside
  their committed warning after a Gust (`QA-NIGHT-DASH-DISPLACED167.md`);
  Fortress wide physical bolt attacks respect intact wall corners
  (`QA-FORTRESS-STRIP-COVER-CORNERS168.md`). Original legal hits and unrelated
  attack types remain tested, not globally nerfed.
- **Technical:** failed control-layout saves retain the unsaved draft and
  allow a retry (`QA-MOBILE-CONTROLS-STORAGE167.md`); native keyboard Space
  on other focused HUD actions no longer spends the dash
  (`QA-HUD-KEYBOARD168.md`). Public desktop Chrome entry and Pause/Space
  checked after TEST.168 Pages publication. All 67 combined release groups
  passed; physical iPhone/Safari and native iOS signing remain explicitly
  unverified. `QA-PHYSICAL-IPHONE-GATE.md` is the current device checklist.
- **Visual reserves:** neither this release nor the earlier .167 release
  incorporates previously withheld ultimate/renderer prototypes. Their
  objective performance acceptance remains unresolved; no threshold or
  prior failed timing result is waived.
