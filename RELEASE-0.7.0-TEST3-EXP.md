# GRIMBORN 0.7.0 TEST3 — experimental
From TEST2 0.6.4 (45324017b1a953a0d95b633e5df8982cc4e2348b). MAIN, TEST1,
and TEST2 untouched by TEST3. Normal saves and game settings isolated
from all other branches; start with zero gold and normal map locks, while
the QA stand injects its existing in-memory test profile only.
* Element reactions: ice + hammer Shatter, poison + fire Ignite. Actual
  accepted-hit bonus limited to target HP and one proc per 1.5s, half bonus
  against bosses; native effects/status and grimoire explanations.
* Eight physical route forks. Short dangerous road has a bounded ambush
  of three native enemies, 28 base gold +14 XP; longer route visits five
  waypoints, 6 base gold +4 XP and no extra ambush. Optional, one per run,
  existing map geometry, no story gate bypass. Pause atlas marks the route.
* Two persistent NPC decisions (Edric/Leya). Rescue → physical later ally
  and one-time help; abandon → real cursed miniboss with telegraphed attack,
  no farmable money/XP, no story or map unlock block.
* Mobile control editor: floating/fixed joystick, resizable and movable
  joystick/dash/ultimate/pause, left/right hands, clear safe insets,
  multi-touch and original keyboard, save/reset/cancel; persistent test3
  layout key. QA button and standalone preview, settings in menu and pause.
QA: reactions, all 8 route geometries/choices, consequences, control
layout/touch at 320×568 / 390×844 / 844×390 / desktop; existing mechanics
regression. Physical iPhone and network campaigning still require tests.
