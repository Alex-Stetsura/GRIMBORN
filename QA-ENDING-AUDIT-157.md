# GRIMBORN TEST.157 final branch audit — read-only

Exact frozen 2f61a714ef563074f8232ffd7a50028995d123b6. No source edits, no release, no physical iPhone test.

## Actual canonical endings and effects

- Покой · Разбить Печать (release): ends compulsory return, souls get normal rest, ordinary repeat runs explicitly remain memories. Leya hears her mother, Ivena says last coal has gone out and will relight only in memories without the chain.
- Обет · Хранить добровольный огонь (keep): replaces coercion with voluntary return; hero stays as keeper, souls may leave. Ran lays down arms, Ivena says flame lives by choice, no longer command.
- Венец · Принять власть Бездны (take): hero assumes control of the Seal on the empty throne, moral uncertainty; Mara cautions throne listens to only one, Ivena notes that hero's word is law and warns not to forget names. Does not declare hero a new tyrant.

CampaignStory.choose writes only one existing ending property, persistently, emits story:ending (no listener in game source), and prevents further choice. StoryUI shows actual three-dialogue-line ending using hero + respective Leya/Ran/Mara + Ivena, same ending stage mechanism for final map. Existing journal epilogue may be reread. No ordinary map state, unlock, reward or replay rule depends on ending. Earlier independent Edric/Leya choices genuinely trigger one-shot helper (12% HP / 2s defense), or actual hostile echo if left, and register authentic resolution; should not duplicate in coda.

Controlled actual runtime: real journal final buttons and three dialogue lines for each branch, all three choices durable, others refused, no non-story save mutation. In both 390×844/22Hz and 844×390/60Hz, actual menu and ordinary Forest/Cave/Abyss starts, 90 actual engine movement ticks, exact serialized world state, next RNG sample and Canvas draw-command traces across all 3 endings. This is controlled branch UI/parity, not an organic full playtest or native graphics performance claim. Raw results.json.

## Real authored references and geometry

Forest actual initial camp (-43,13) and actual ordinary Smashed Watch Sign. SideQuestRules.positions(0) + clearing returns (858,1917). Radius12 A* actual path2276.40u, 49 waypoints, 24.7–32.5 seconds one way at speed92–70, 49.5–65s round trip. Actual controlled native walk to site from original camp: 2280u, 31.67 seconds at Barbarian72, stopped 32.8u from sign; no enemy AI ticked, no teleports. Therefore too long for a compact optional epilogue; do not make a new empty fetch mode.

Native existing stage art decoded and rendered directly. Forest story camp/hero/Ivena, original world camp and sign, actual chapter8 throne backdrop and native ending scene (hero/Mara/Ivena/Seal): current images in this folder. Painted throne in distance is not a traversable object in story scene. Actual seal painter is a circular medallion with dark material, brass inset, engraved symbol. It does NOT supply a discrete royal ring/crown inventory/held asset. Chapter1 king’s treasury ring exists in authored dialogue, not an existing physical prop. Camp flame0/1, log and grave forms exist; watch sign light really is tipped, dark and broken; do not pretend simply changing color repairs it.

## Proposed optional compact interactive coda (NOT IMPLEMENTED)

Use current StoryUI/GuardianCinematic infrastructure and real props, preserving story and combat. One optional physical act that expresses already fixed decision; completion recorded only by actual intended object interaction, not skip or reading. No new map, enemy, stat, currency, reward or required progression, no secondary moral choice, regular routes/rewards unchanged. Coda revisits reveal completed object state. Conditionally expose only chosen ending, use keyboard/touch accessibility, explicitly let player leave and revisit. No new NPC: original native actors only.

1. Pокой — actual cold first camp as required by canon, a broken final-seal fragment laid beside an actual grave in a memorial act. Fragment shape/shatter would be genuinely new same-style asset/design from existing seal motif, not already authored, and must pass native visual quality. No new resurrected fire.
2. Обет — keep actual camp fire alive by feeding existing log/ember, native physical flame responds and remains lit. No timer/loot or second decision; animation and state distinguish action from passive dialogue.
3. Венец — actual final-stage medallion transferred to hero's visible possession/control, remains intact. Do not invent a walk up the distant painted throne, a currently non-existent crown model or forced rule over people. Hand/secure prop visual requires careful same-style authored animation, no idle walking.

Important: each is a concrete proposed realization, not current feature; no code work until parent design approval. Stronger option is a compact single act using present scene infrastructure rather than an entire new gameplay mode or long empty approach. Test design must prove first runs/canon and normal gameplay exact, durable action/skip/unrelated endings isolation, no gold/XP/rank/quest/regime effects, actual rendered before/after source frames both orientations (no concept-only).
