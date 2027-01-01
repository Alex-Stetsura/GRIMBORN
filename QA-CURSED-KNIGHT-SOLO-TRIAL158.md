# TEST.158 genuine native solo-weapon trial — Cursed Knight unlocked

Exact runtime from commit 1073547e4b1e8a10f01769f9e77c29d5a5d926cb/tree88778368ce0a9ad3d8a9301d19bdf9ff7bc0dff3, frozen `gb-arachnid-158-base` snapshot (257 paths). One predeclared actual route only. Source/user account unchanged, isolated profile only, no publication. Prior actual native Nightmare Judge discovery and Warrior dash trial unlocked key and Berserker; input `berserker-earned-profile.json` SHA1ceb1a0eadc4c3add64d1cecb597f5752ab27cec3c61b0371d91f5f203364b7c, exact persisted actual previous run (gold858, key true, hero4 true, hero5/6 false). No new purchases/ranks/relic changes. Same previously earned Huntress/global ranks, Morbius scroll, map and silentBell. Load exact isolated profile; no fixture key or map/hero grants.

## Exact native rules, actual control
`Оружие последнего воина`: current `challengeRunOptions()` permits only `multi` among weapon/evolution categories, other stat/passive choices legal. `challengeExtraWeapon()` explicitly checks all non-multi weapon states. Native `challengeCanFinish()` and `settleChallenge()` require actual nine unique scheduled wave deaths, no other weapons, no failed flag and final Guardian victory. Scroll ultimate is native hero ability, not additional weapon rank, and actual engine allows it; this does NOT mean no ultimate was used. Native `openChallenges()` menu text and `trialBegin('solo',false)` start Huntress/default, Forest/Warrior, lv1 XP0, no extra weapon and wave counter empty. No ordinary weapon-path/archetype plan in trial. Seed12764594 offset4; same initial195HP,32.313 damage,speed91,rate.31. Predeclared actual primary multi/prerequisite/evolution followed by mobility/ward/regen/armor preferred if offered and primary power/rate/crit. Each actual UI offer selected from real legal available pool. Existing reactive hazard/collision steering, no artificial dashes. Native scroll ultimate when ready and visible fight. Test-only observation of real card options, every `challengeExtraWeapon` check, native wave counter and settlement. No weapon, damage, RNG, state or counter injection. Node VM390×844 simulated viewport,25Hz,.28s reaction; not physical phone. One run only, cutoff2400s, no retry.

Reproduce from snapshot:
```
env EARNED_BERSERKER_PROFILE=<exact berserker-earned-profile.json> BALANCE_DIFFICULTY=1 BALANCE_MAP=0 BALANCE_HERO=2 \
 BALANCE_TRIAL=solo BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_SEED_OFFSET=4 \
 AUDIT_ROOT_AWARE=1 AUDIT_NO_BUDGET=1 node /tmp/gb-roster-trials-158/cursed-knight-solo-trial.cjs <snapshot> /tmp/gb-roster-trials-158/cursed-knight-trial.json 1
```

## Genuine result
WIN 1832.48s (30:32.48), level41, kills12196, all nine actual distinct scheduled boss waves tracked by native counter then actual Forest Guardian (20500HP, spawn1800, death1832.48). At Guardian death native `bossWaves:[1,2,3,4,5,6,7,8,9]`, `extraWeapon:false`, `failed:false`. Final215/215HP, min alive ratio .900, zero seconds below30%, one actual recorded HP-loss event. 37 actual reactive dashes,88 genuine native scroll ultimates. Actual 40 upgrade screens /120 options, zero unknown or illegal weapon offers, exactly six weapon/evolution-category offers all multi (five new ranks and actual Тайная очередь evolution). 0 extra-weapon frames and 0 failed frames. All choices retained; actual legal primary upgrades selected damage54.4775, rate .14583, speed116.14, armor .26, regen1.77, leech .03, maxHP215; additional weapon counters all0 and multi6. Restricted legal pool enabled strong primary-card build in this specific prepared profile and seed. Not evidence of average first-run difficulty/ease or a reason for blanket nerfs.

## Actual settlement
Native `trialCompleted:true`, reward `Проклятый рыцарь`, native `heroUnlocked(5)` true; Berserker remains true and Witch false. Actual persisted roster flags `{4:true,5:true,6:false}`. Native ordinary payout522 from gold858 to1380, no invented trial gold. Campaign Forest victory2→3, all existing other wins/unlocks unchanged, ordinary kills12623→24819 and bestiary/awards updated by native gameplay. All permanent ranks/relic/map/scroll/shop state unchanged. Actual ending profile and actual localStorage persisted profile structurally exact; standalone `cursed-knight-earned-profile.json` is exact persisted JSON object serialization. No further trial performed or user profile altered.

SHA256:
- `cursed-knight-trial.json` 4b5ffb7a49ec9c26b1f28a975d14b19897e890c8efe32b9802974d890929e97b
- `cursed-knight-solo-trial.cjs` c5a08a522ad538dd08e9e8fc57ffa5f971bfb6a8bc5126ce0e7571204f82f764
- `cursed-knight-earned-profile.json` 23264017919a12d3ec901b074e9e074440513d879234c4f5bf016b41b9500ebf
