# TEST.151 Swamp Warrior — actual early regeneration candidate

Same exact isolated `.151` runtime as prior two failures, source manifest `8bb7113838bcf129ee0c9ef031a2078dcbdc197b5a06efeedc67f8d4e3b5b223`, unchanged after two sequential new routes. Compared to saved exact controls using same seeds, actual previous progression proofs, total2100 purchases, reserves256/194, AshenCrown, class/goal, existing one Threat-priority UI choice and native input/card/cover strategy. Only test-only scoring change reserves first actual offered `Регенерация` at levels2–5. No forced cards, no game source/stat/default setting modifications, no exact user save. Native fixed-policy VM viewport390×844, dt.04, not physical iPhone or human performance.

Actual first divergence was identical offer in each pair: Barbarian level3 at20.80s `Могильная цепь / Клинки / Регенерация`, original Blades→candidate Regen; Huntress level2 at18.80s `Регенерация / Мультивыстрел / Убийца великанов`, original Multi→candidate Regen. Both subsequently followed unchanged original scoring; every card actually drawn.

| Hero / seed | Policy | Result | Bosses | Low HP | Net payout | Fatal source |
|---|---|---|---:|---:|---:|---|
| Barbarian 12974052 | control | death16:52.28 | 5/5 | 108.12s | 280 | ordinary Poison Toad warned spit |
| Barbarian 12974052 | early regen | death19:02.92 | 6/6 | 91.80s | 324 | ordinary Drowned contact |
| Huntress 12869323 | control | death23:12.72 | 6/7 | 88.84s | 396 | ordinary Drowned contact |
| Huntress 12869323 | early regen | death20:39.64 | 5/6 | 15.72s | 320 | ordinary Poison Toad warned spit |

Both candidates still failed before Guardian; Fortress remained locked. Barbarian +130.64s and +1 boss, Huntress -153.08s and -1 boss despite reduced low-HP exposure. Evolution delayed one rank in each, later card/weapon paths differed. Barb candidate regen2 vs0 and armor0.29125 vs0.22125, ward0 vs1; Huntress regen1 in both, ward2 vs1, gust1 vs3. Therefore early regeneration alone is not demonstrated as causally beneficial or harmful; no universal recommendation/stat tweak. Fatal sources swap between otherwise independent paired trajectories: the ordinary Poison Toad warned spit now killed both classes at least once, and Drowned contact likewise. A future narrow native check of actual toad warning geometry/acid and legal avoidability (not another stat buff) may be more informative than endlessly changing early cards. No unfair outside-marker hit is proven by these full-route logs. One seed per class, no whole-game balance conclusion.

## Reproduction
`gb-release-balance/tests/swamp-regen151.sh gb-release-balance151 gb-release-balance/results-151` sequential runner. New full raw `results-151/swamp-regen-h0-offset6.json` and `swamp-regen-h2-offset5.json`, prior control `swamp-earned-h0-offset6.json` and `swamp-earned-h2-offset5.json`, combined `swamp-regen151.csv`. Verified all common setup/initial-state/purchase/provenance/settings and one actual UI choice, actual first card divergence and all later card offers, Fortress unlock correctly remains false, runtime hashes unchanged.
