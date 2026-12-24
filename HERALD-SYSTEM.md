# Глашатай · prototype for TEST1
Preserves class ID 9, existing progression key chapaevsk, baseline auto echo,
archetypes and existing save profile. Additional abilities are per-run state,
not purchased permanent abilities, except existing scroll-gated ultimate.

| Shout | Range (world units) | Windup / cooldown | Effect |
|---|---:|---|---|
| Крик ужаса | 110 | .26 s / 11 s | Ordinary mob flees cast position 1.3 s; 4 s absolute control immunity after activation; no boss fear |
| Крик разрушения | 116 | .30 s / 12 s | +16% damage vulnerability 4 s ordinary; +8% 3 s bosses; no stacking |
| Крик ярости | 104 | .23 s / 9 s | 1.35× normal damage (boss .72 multiplier); terrain-safe shove 39 on ordinary mobs only |
| Апокалиптический рёв | 175 | .65 s, 100 credited kills, Morbius scroll | One 5.2× pulse (boss .78 multiplier); terrain-safe shove 65 ordinary only; own ultimate kills do not charge next |

Shared 2.25 s recovery, control lockout after shoves 3 s, no new enemy
speed, cooldown or armor mutations outside transient tagged targets. Committed
dashes/projectiles are not cancelled. No wall crossing. Pausing/level-up
freezes windup until simulation time resumes.

Touch: three 50px buttons in free safe-area near configured thumb side, avoiding
existing custom control positions. 1/2/3 on keyboard. Existing Q/ultimate button
unchanged. Buttons shown only for Herald during play.
Owner: cast and damage attribution bound to active simulated player and its
owner ID. No remote authority accepted by UI; future coop host must switch
active player context and authorize commands. Not an implemented network protocol.

Visuals: built-in ImageGen, separate four painted true-alpha blast rings packed
in one WebP (1024×180); dynamically animated scale/fade; exact windup radius and
short release boundary; deterministic native Canvas fallback. Legacy audio cues
remain; no dedicated new sounds synthesized. Dedicated sound assets pending Sound
plugin.
Tests: herald-shouts.cjs, herald-preview.cjs, existing class-traits,
friend-heroes, mobile-controls, hero-ultimates, regression; actual Chromium
browser script herald-browser.py prepared but environment browser binary missing.
Existing friend-hero-visuals.cjs fails same legacy ellipse assertion on pristine
0.8.3, independently confirmed; unchanged by this prototype.
