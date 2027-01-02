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

## Release-gate follow-up through TEST.171 (Jan 2, 2027)

Reference: exact verified live TEST.171, local commit
`9805ebedea87cc04f75a098a3ca0cf9c9612ecb5`. This is a gate inventory,
not a new claim of an ordinary complete human playthrough.

| Gate | Additional accepted evidence | What remains |
|---|---|---|
| Art and motion | Earned 24 native Guardian phase portraits (TEST.169); original Forest root-cut event sound (TEST.170); physical sweep warning widened to the existing moving forge weight (TEST.171). All 374 locked first-map/Cave/Huntress style references still pass. | No withheld ultimate, knot, root, shield, portal or hit-fleck prototype promoted. Need actual asset quality and reliable real-device performance review; avoid decorative primitive shapes while keeping real hit warnings. |
| Content | Moving Caravan interception (TEST.169), optional offensive Chapel sortie (TEST.170), clear-gated Cave archive scout/return/escort (TEST.171). Native default paths and same rewards/rarity preserved. Original eight ordinary replay choices and seven trial summaries remain. | Organic scout reached the master safely, then lost the ordinary final escort. Need more sustained earned wins and meaningful world variety rather than repeating similar forks. |
| Balance | Separate earned Witch Warrior defeat at 31:06 with all recurring bosses defeated (TEST.169); Necromancer Cave Wanderer defeat at 29:44 with weak late kill/XP flow (TEST.170); Berserker Cave Warrior defeat at 19:27 despite six recurring kills and two actual evolutions (TEST.171). Cave Scout guard took 277s on legal defensive Huntress choices; no fabricated win. | Broader roster and later-map ordinary play evidence, genuine legal choice/purchase tradeoffs, not blanket class adjustments from individual seeds. |
| Technique and fairness | Clipped Glass Cantor reflection, organ ray coverage, forge weight width and Malkar signature visible-body target (TEST.169–171). Focused HUD and old keyboard ownership handling, held Space, stale movement key, general settings write failure notice/retry (TEST.168–171). | Physical iPhone/Safari, audio interruption and subjective visual clarity, actual touch and native iOS installation remain open. |
| Release | 85/85 combined checks, 94 portable parts / 260 modules, actual web source closure 289 files / 245124948 bytes, Pages all jobs successful; actual desktop Chrome new run and pause verified. | No physical iPhone or native signed app, no claim of release-ready 1.0. |

Use the last verified public build and `QA-PHYSICAL-IPHONE-GATE.md` for
a physical validation session; do not lower or repeatedly rerun held
render timing gates. The stable game remains playable while independent,
specific candidate changes are developed and verified. Do not equate
hourly releases, test counts or archive size with finished quality.

## Release-gate follow-up through the verified TEST.172 release

- Twenty original personal-technique build goals can now be chosen before an ordinary run; no ranks or items granted. Both orientations, 40 controlled starts, 720 legal offer rolls compared with existing manual focus, exact opt-out. A fresh ordinary Malkar run earned and used the selected technique at level 8 with no purchases in 87.48 seconds before the planned research stop. It was not a map clear. `QA-SIGNATURE-MENU-PLAN172.md`.
- Actual earned Morbius victory in Bloody Village, Wanderer, 32:34.56, level 27, 4596 kills, actual Guardian and detached arm defeated, 8/9 recurring defeated, near-death minimum 0.7% health. Different budget/scroll and seed than prior losses; no class stat changes. `QA-MORBIUS-VILLAGE172.md`.
- Native Village Censer casts now show their existing rounded contact limits (no combat change), and final Guardian victory cinematics retain the visible duration across hidden page events. `QA-VILLAGE-CENSER-CAP172.md`, `QA-SEAL-CINEMATIC-LIFECYCLE172.md`.
- 92 combined checks passed, native resource closure 289 paths /245128704 bytes, 94 portable parts /260 modules. Exact public desktop Chrome verified the genuine build-menu selection and Arsenal goal card. No physical iPhone, no signed native app. Held rank confirmation graphic and previous material-render prototypes are not live; local Chromium unavailable, do not claim new visual/performance results.

## Release-gate follow-up through the verified TEST.173 release

- A physical branch for an existing side activity is not a new world
  system: the Burning Wagon event now offers moving cargo to genuine
  shelter in addition to the original stationary rescue. Real accepted
  hits drop the cargo, no extra reward or rarity. Two actual early
  controlled event-placement comparisons cleared the carry option faster
  with higher HP; no claim it is universally harder. `QA-WAGON-CARGO173.md`.
  The other differentiated rare alternatives remain refugee evacuation,
  caravan interception and chapel sortie.
- Swamp beacon ignition and genuine expiry now have original material
  audio. Broodkeeper warnings show existing full swept larval contact.
  Held narrative shortcut keys no longer skip consecutive scenes.
  `QA-SWAMP-BEACON-AUDIO173.md`, `QA-SWAMP-BROOD-WARNING173.md`,
  `QA-STORY-KEYBOARD-REPEAT173.md`.
- Genuine earned Knight Swamp Warrior run died at 23:19.12, LV35, 8928
  kills and all seven spawned recurring bosses defeated. Sustained damage,
  not a fabricated final clear; no global class stat changes.
  `QA-KNIGHT-SWAMP173.md`.
- TEST.173 97 combined checks passed, 374 persistent visual reference
  checks, public desktop Chrome ordinary run and pause verified.
  Exact web source closure 289 files /245134418 bytes, portable 94 parts
  /260 modules. Physical iPhone and withheld material prototypes remain
  open.

## TEST.174 follow-up (candidate gate)

- Existing Black Altar now permits a genuine optional timed curse trial
  versus the original HP sacrifice. Old reward, pool, rarity, and model
  remain. One actual forced-event-only ordinary Huntress success and
  three honest failures, including ordinary hits; no false balanced-for-
  all claim. `QA-ALTAR-TRIAL174.md`.
- Actual Village transformation now has a specific original material
  sound, and the Necropolis chariot warning shows its existing contact
  width. No model/motion overhaul or withheld prototype promoted.
  `QA-VILLAGE-ARM-AUDIO174.md`, `QA-CRYPT-AXLE-WARNING174.md`.
- Mobile control layout confirms storage before applying a draft, with
  retry/cancel and no ambiguous rollback. Existing successful-control
  fixture corrected to return the recorded write. `QA-MOBILE-CONTROL-CONFIRMATION174.md`.
- Separate earned Herald Fortress Wanderer died at 31:49.44, LV32, 7210
  kills and seven recurring bosses, no final clear. `QA-HERALD-FORTRESS174.md`.
- 102 verified smoke groups on frozen runtime; initial 101 + corrected
  already-fixed historical story invocation, as fully documented. 289
  exact app source paths /245139916 bytes, portable 94 parts/260 modules,
  374 original visual refs. Actual device and held visual gates open.

## Release-gate follow-up through TEST.175 integrated candidate

- Two authored Malkar thread inventory variants replace the old inexpensive line/ball icon. Real legal normal/evolved selection and pause inventory, 24 pixel-exact whole-world frame pairs and 954 other identical menu images. Original source sheet and material reference preserved. No in-world thread effect changes. `QA-THREAD-CARDS175.md`.
- True regeneration and speed rank caps now shown in selection on Warrior/Nightmare, not invented or altered; 36 exact native legal rank checks/choices through cap. `QA-PASSIVE-RANK-DISPLAY175.md`.
- Ordinary profile write confirmation fixes real dropped/ambiguous/superseded write handling while preserving true rewards, no automatic overwrites and no duplicated settlement. 56 paired/fault scenarios, existing save regressions passed. `QA-PROFILE-WRITE-CONFIRMATION175.md`.
- Separate earned Arachnid Necropolis Wanderer TEST.174 loss at 37:56.36, LV30, 7019 kills, 8/9 recurring defeated, true payout464 and persisted balance792. No class-wide change based on one fixed seed. `QA-ARACHNID-NECROPOLIS175.md`.
- All 111 combined groups passed on frozen candidate; 374 existing references, 289 exact runtime paths, 94 portable parts /260 modules. Physical phone and held visual gates remain open. The Barbarian authored ultimate and the ultra-rare Stone Beast prototype are separate reviewed-in-progress candidates, not included in TEST.175. No multiplayer or signed native iOS release claim.

## Release-gate follow-up through TEST.176 integrated candidate

- Menu audio now stops its active score transport, hidden menu cues and context recovery during pagehide/hidden state, then resumes the same foreground intent with current saved toggles. Actual 20 paired before/after scenarios; corresponding gameplay/profile/save/track state exact. Existing run/upgrade pause preserved. `QA-MENU-AUDIO-LIFECYCLE176.md`.
- Separate earned Malkar Abyss Wanderer TEST.175 one fixed attempt, loss31:08.40, LV21, 2776kills,3/9 recurring defeated, final Regent24839/27000; actual earned payoff433 and persisted gold471. Late XP/offense bottleneck in this path, no blanket class nerf/buff. `QA-MALKAR-ABYSS176.md`.
- All112 combined checks passed including 374 original visual refs, 289 exact runtime paths,94 portable parts/260 modules. No user save changed. Three rare items are separate in-engine prototypes under user visual review/integration testing, not in this live source, and earlier approved Barbarian visual remains held pending dependable performance/physical tests. No signed native iOS or multiplayer claim.
