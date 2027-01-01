# TEST.151 Swamp paired difficulty comparison: legal progression

Exact `.151` runtime `gb-release-balance151` (unchanged source manifest `8bb7113838bcf129ee0c9ef031a2078dcbdc197b5a06efeedc67f8d4e3b5b223`) used for both tiers, after .152 package gate. Two new sequential native Wanderer routes against exact prior Warrior controls. Same within each hero pair: seed, init, actual prior progression hashes, 2100 real legal purchases, reserve256/194, earned AshenCrown equipped, default archetype, intended goal and actual card/steering/cover policy, one existing Threat-priority UI choice. Proven earlier Forest→Cave→Village wins reconstructed, not user save. No forced upgrades, no new stats/default changes. Native VM 390×844, dt.04, not physical iPhone/human play. Two hero pairs with distinct seeds, not direct hero ranking.

| Hero/seed | Difficulty | Result | Bosses | Minimum alive HP | Low HP | Net payout | Fortress |
|---|---|---|---:|---:|---:|---:|---|
| Barbarian 12974052 | Warrior | death 16:52.28 | 5/5 | 0.5% | 108.12s | 280 | locked |
| Barbarian 12974052 | Wanderer | death 29:21.32 | 9/9 | 2.4% | 75.76s | 363 | locked |
| Huntress 12869323 | Warrior | death 23:12.72 | 6/7 | 2.3% | 88.84s | 396 | locked |
| Huntress 12869323 | Wanderer | **win 31:41.56** | **9/10** | 37.7% | 0s | 566 | **unlocked** |

Huntress Wanderer killed final Drowned Patriarch (actual `finalGuardian` defeated at1902s) and opened Fortress via actual win, while ninth recurring boss remained alive. This is legitimate chapter completion, not claim all ten killed. HP88.29/167.11 at finish. Barb Wanderer killed all nine scheduled recurring bosses, died before Guardian from ordinary Bog Trapper warning at29:21. HP206.6 at26min to157.7 at27,60.2 at28 and25.7 at29, after repeated late pressure. Huntress Wanderer gained evolved Lightning and Hurricane with existing Multi evolution; her Warrior run evolved Hellfire instead. Both classes lasted materially longer on Wanderer, one achieved a legal win. Different difficulty changes encounter/card trajectory despite same seed, so no universal tier claim. No outside-marker or specific unavoidable hit proven by these full routes. No blanket nerf, no stat patch.

This expands attained legitimate campaign coverage to Fortress for Huntress. If future route reconstructs this progress, record the actual Guardian win/unlock, not all recurring bosses defeated. The newly earned `bogLantern` relic and net payout566, plus reserve194, can fund Fortress mastery600 (90+110 per node ×3) and leave reserve160. Warrior remains challenging on this sample, but further campaign coverage need not wait for a Warrior win if normal legal progression permits Wanderer clear.

## Reproduction
`gb-release-balance/tests/swamp-wanderer151.sh gb-release-balance151 gb-release-balance/results-151` sequential runner. New raw `results-151/swamp-wanderer-h0-offset6.json` / `swamp-wanderer-h2-offset5.json`, exact Warrior controls `swamp-earned-h0-offset6.json` / `swamp-earned-h2-offset5.json`, summary `swamp-difficulty151.csv`. Verified complete common init, seeds, prior purchases/proofs, actual cards, single target choice and actual unlock on win only, unchanged source hashes.
