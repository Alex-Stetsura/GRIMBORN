# Fortress structural courtyard pilot — WITHHELD, not published
Exact reference: TEST.151 commit `751902b`. Candidate edits only `src/location-geometry.js`; tests added independently. No production or coop claim. This is native Canvas, not iPhone.

## Passed mechanical gates
- 51 fully exact authored/spawn/challenge cells; 6,727 exact cells on other maps. 453/961 varied, 508 classic, all 32 jitters and 16 2×2 topologies. 144 continuous expanded-rectangle graph cases for radius12/24/32, 158,524 connected arrangement points, all four edges connected; same IDs, kinds, shape size and solid area. LRU128.
- Native 22/60Hz 14 exact unrelated-map frame hashes; exact authored quest/route/expedition pointers; real legal spawn→gate→courtyard movement distances (old1361.6/1359.6, candidate1356.2/1354.8); actual open arbalest damage11.232 both, wall0. Real phase II/III Guardian gates/shutters hit when standing and can be walked out of, including 36 actual ordinary mobs (12 escapes).
- Original siege front/flank/capture, rally, once reward and abort PASS. Arsenal safe51/risk52/repeat12, original ordinary spawn frame exact; no reward/unlock change. Independent same-version authored red/green route, solo target ownership, field exact old currency/XP; actual Marshal charge562.5 once and shield one physical fan; final payout140/105g exact once, abort no aid. These are controlled real engine tests, not whole organic campaign.
- Initial native fixture mistakenly copied Necromancer damage12.48 to Barbarian; independently verified baseline Barbarian armor.1 gives exact11.232; fixed expected constant with strict old/new parity, original failed log kept. Initial expedition test missing source manifest restored exact commit blob to both isolated directories; initial ENOENT retained. Historic .140 route-aid test expects pre-feature reference HUD, nonapplicable to same-version .151; original test unchanged and failure retained, separate same-version test passes.

## Predeclared performance gate FAILED
27 blocks, 2592 raw samples, balanced AB/BA per pair; 191 GC events, 124 in timed block spans. Gate <=1.10 median and p95 for every block and pooled, unchanged. All warnings passed (native identical overhead zones, candidate99.58–101.31% pixels; contrast102.8–104.5%).

| Pooled mode | median ratio | p95 ratio |
|---|---:|---:|
| 390-high-cold | 1.0042 | 0.9811 |
| 390-high-warm | 1.0148 | 0.9600 |
| 390-low-cold | 1.0111 | 1.0226 |
| 390-low-warm | 1.0151 | 1.1152 |
| 844-high-cold | 0.9966 | 0.9854 |
| 844-high-warm | 0.9924 | 1.0276 |
| 844-low-cold | 0.9906 | 0.8646 |
| 844-low-warm | 1.0027 | 1.0252 |
| pure-cold-geometry | 1.0570 | 0.9823 |

Failed blocks (no cherry-picking or repeat until lucky):

| Mode | Block | Median | p95 |
|---|---:|---:|---:|
| 390-high-cold | 2 | 1.0075 | 1.1215 |
| 390-low-cold | 1 | 1.0068 | 1.1719 |
| 390-low-warm | 0 | 1.1363 | 0.9023 |
| 390-low-warm | 1 | 1.0071 | 1.2848 |
| 844-high-warm | 0 | 1.0351 | 1.1098 |
| 844-low-warm | 1 | 1.1037 | 1.3593 |
| pure-cold-geometry | 0 | 1.0410 | 1.1928 |
| pure-cold-geometry | 2 | 1.0797 | 1.3296 |

Terrain and rendering source exact. Actual visible object counts equal for each tested cold camera, totals1727/1727 portrait and864/864 landscape; warm12/12 or6/6; same cache sizes. Only added cold work one protected-set string lookup and hash on misses. Warm hits exact old cache path, irregular timing spikes in both versions, no obvious optimization to satisfy warm gate. Do not release or present candidate as progress; no organic candidate runs due failed gate. True earned Fortress lineage exists separately for baseline balance audit; not a candidate result.

## Evidence
- Native frames and mechanical results `/tmp/grimborn-fortress-courtyard/`; actual comparison `courtyard-native-proof.jpg`, `results.json`, `authored/results.json`.
- All raw performance data including failures and GC timestamps `/tmp/grimborn-fortress-courtyard/perf/results.json`; output `/tmp/gb-courtyard-perf.log`.
- Initial fixture failure `/tmp/gb-fortress-courtyard-native.log`; strict corrected run `/tmp/gb-fortress-courtyard-native-2.log`; source manifest initial failure `/tmp/gb-courtyard-fortress-expedition.log`; exact manifest run `/tmp/gb-courtyard-fortress-expedition-2.log`; historical incompatible HUD `/tmp/gb-courtyard-fortress-route-aid-2.log`; actual same-version comparison `/tmp/gb-courtyard-authored.log`.
- Runtime-only withheld diff `fortress-courtyard-151-WITHHELD.patch`. Candidate and original isolated directories remain; no published files changed.
