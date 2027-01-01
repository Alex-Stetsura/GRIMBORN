# Rare refugees: optional evacuation (candidate TEST.149)

Existing 3% once-per-run roll, twenty events and thematic pools are unchanged. The original defense acceptance remains the exact original path. If native geometry provides a genuinely traversable two-civilian lane, refugees offer a second path: take the existing civilians out of their camp to a physical shelter and defeat the same waves. The original camp and tents remain in place while the native traveler/elder walk along a visible dashed lane with the hero. The destination uses the existing shelter tent. They stop if the hero moves more than 76 units away or loses direct ground access. There is no teleport, invulnerability, new item/art, economy, encounter probability, or additional reward. On co-op state or blocked shelter geometry only original defense is offered.

## Controlled native paired QA

```
node tests/refugee-evacuation.cjs ../gb-release-refugee-baseline /tmp/grimborn-refugee-evacuation
node tests/random-encounters.cjs
```

Exact frozen .148 baseline. Actual index load and native Canvas at 390×844 22 Hz and 844×390 60 Hz. All twenty original choices' runtime state and Canvas hash exact after acceptance, including a complete original defense: wave timestamps, native picture, reward and state equal. Separate full original rare events suite passed all twenty success paths, the 3% one-time roll, refusals and legacy failure/expiry/reset cases. Only the camp offer has extra buttons when a valid route is offered.

Four full candidate controlled evacuation paths: Forest and Swamp at each frequency. Actual native walking and movement, not teleport; ordinary updatePlayer/updateEnemies/encounter calls. Scripted kills and invulnerable hero isolate completion, not organic combat balance. Each 240-unit route had the original same 20 attackers across five waves, exact relative spawn times, 145 base objective HP, 52s deadline, same +25XP and regional existing 45 / 65.25 gold. 22Hz completion 28.55s, 60Hz completion 28.47s. All event-owned targets truly killed by solo and marked once. The native pressure fixture confirms HP is genuinely reduced by pursuing enemies; stopping/rejoining/pausing is real. Clearing waves before escort reaches shelter does not reward; actual living nearby hero and real traversed destination are required. No double claims, direct premature settlement, death, timeout, leave or foreign ownership payout; new run resets event. Negative geometry fixture uses native solid obstacle position and verifies invalid evacuation cannot be selected, default defense still available. Scope excludes real iPhone validation and unforced rare-event frequency claims.

Proof at both frequencies includes normal defense and actual mid-route civilian walk, existing native enemy pursuit prior to any controlled kill, with camp, destination and moving actors visible. No new art; no externally sourced graphics.
