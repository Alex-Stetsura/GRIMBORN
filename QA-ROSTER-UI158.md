# GRIMBORN TEST.158 — honest current hero roster (candidate only)

Exact baseline HEAD 1073547e4b1e8a10f01769f9e77c29d5a5d926cb/tree88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3; no tracked working-tree changes before/after. Native Node VM actual game source, native @napi-rs/canvas authored portrait pixels and gameplay frames. CSS layout not rendered in this environment, no physical iPhone or browser screenshot claim.

## Concrete source evidence
- src/state.js heroes length=10; heroUnlocked requires integer 0..9. Always available: IDs 0/1/2/7/8/9. ID3 Morbius is unlocked by actual special duel kill (combat.js); IDs4/5/6 are real dash/solo/noheal trial reward heroes (challenges.js). Save challengeHeroes normalization retains exactly IDs4,5,6. The extra eight lockedHeroes names have no hero definition, profile or unlock path.
- src/ui.js heroSelect was sole consumer of lockedHeroes: appended eight permanently disabled fake buttons at IDs10..17. Removed just that UI append and now-irrelevant names Set; const cards rather than let. Retained all actual 10 cards and existing roster note, markup, history, unlock descriptions, selection, styling, internal lockedHeroes constant, generic lock fallback API. No state/game/save/code asset deletion. Unrelated ordinary enemy names "Стрелок" and "Монах" unchanged.
- IDs omitted from visible grid: Паладин, Дуэлянт, Шаман, Кровопийца, Стрелок, Монах, Повелительница теней, Изгнанник.
- Candidate ui.js and source-only patch in this isolated directory. Existing tests exact-hero-icons.cjs and hero-portfolios.cjs formerly expected fake lock icon in grid; only changed assertions to require 10 real cards, 4 real lock cards on initial fixture and no fake lock icon. Internal MenuIcons.hero(10) still emits actual lock fallback icon (verified directly in new harness).

## Native functional QA
390x844 and 844x390, modeled DPR3; 4 profile input scenarios per view, initial and after all real accessible selections =16 exact paired hero-selection panels. All ten retained buttons byte-for-byte identical; full candidate panel equals baseline with only the exact contiguous eight placeholder buttons removed. Exact selection state, save object, real roster, trial definitions.
- fresh save: 6 available, 4 real locked.
- actual worker-earned Morbius profile (gb-morbius-acquisition-158/obtained-profile.json): 7 available, 3 trial heroes locked.
- actual worker-earned Judge key (/tmp/gb-roster-trials-158/judge-earned-profile.json): 6 available, 4 locked. Key is mode access, not trial hero reward. No claim any trial hero was genuinely obtained in this UI test.
- explicit legacy-invalid negative fixture: old unsupported challengeHeroes keys 10–17 filtered by original normalization; old hero/selectedHero fields do not select a nonexistent class; valid Morbius entitlement kept (7 available/3 locked). All eight invalid direct runtime selected IDs10..17 per view fall back exactly to Barbarian via existing actual engine start and match native full canvas/state (16 fallback pairs).
- Each actual scenario every hero's profile history and combat tabs (160 total candidate/baseline exact page pairs), real selectable classes, lock conditions and portrait bytes unchanged; eight actual normal gameplay start/update/render state/native pixel pairs identical.
- Exact full actual game HTML fragments for fresh grid saved fresh-{390,844}-{before,after}.html, not a CSS mock screenshot. verify.cjs, verify-results.json; actual original profile inputs passed as arguments.

Existing updated exact-hero-icons.cjs PASS (native exact live idle sprite PNG, cache encodes, lock fallback, state/RNG); updated hero-portfolios.cjs PASS (4 viewports, all 10 profiles, 30 lore paragraphs, portable exact original assets/return illustration); existing menu-icons.cjs PASS (3 viewports, all 10 hero portraits, 22 weapons/evolutions and actual selection/arsenal).

## Portable
packDocument candidate decoded bytes 245139983 (-356); only module m:src/ui.js and payload bucket payload-b0b-00.js differ, all other segments exact. gzip/fflate target module exact. Fully inlined offline actual runtime, no local script fetch, fresh panel exact to source candidate; all ten actual accessible selections/start under explicit all-unlocked test fixture (not earned gameplay) passed. portable.cjs / portable-results.json.

No root edits/publication. Ready for root integration and subsequent public Chrome verification of actual 10-card menu; real iPhone remains unverified.

Supplemental genuine Berserker trial profile (not fixture): actual persisted berserker-trial.json SHA20abf88d4c360e27f26b839bc1b4d7bee8dce128eb9e3ba7e7c4d24fa95445ac equals ending profile, completed with 100 qualifying dashes, hero4 true and hero5/6/Morbius false. Both portrait and landscape native menus retained seven truly available and three real locked cards; all retained old cards exact, then real selection/ordinary start of Berserker, 30 updates and full canvas/state/save exact. Four panel pairs exact except eight omitted placeholders. Reproducible tests/roster-berserker158/verify.cjs and results.json; no physical iPhone claim.
