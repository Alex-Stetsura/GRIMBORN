# TEST.150 candidate — native side secret landmarks

Baseline exact TEST.149 index SHA256 `7f3a9be1e81b710e392142044b1ea23f7946b0aa9e8431aee9646c5e108cedde`; old `src/side-quest-visuals.js` SHA256 `f3dbe3be091bcff90d876f0a58f160b066073199b6d520ec7937ef9db176ea43`.

The actual native source rendered every one of the eight side-secret locations with an opaque shadow and an approximately 26–36px rectangular box of flat fills. This predates native modeled encounter/arena scenery and is especially visible next to the approved Huntress. The before frame `/tmp/gb149-cache-before.png` confirms the mismatch on every map.

No new art or imported material. Reuse existing approved original source sprites, chosen to fit the hidden object or the actual described hiding place (some are not chests):

| Region | Actual secret hint | Existing native asset |
|---|---|---|
| Forest | Token at dead roots | ForestArenaArt low broken roots (3) |
| Cave | Prospector's bag concealed in rubble | ArenaStageArt cave crystal rubble (1) |
| Village | Sealed casket | EncounterPropArt existing chest |
| Swamp | Waterproof bag by reeds | ArenaStageArt swamp overgrown root/reed bundle (3) |
| Fortress | Purse beneath cracked stone | ArenaStageArt broken masonry (4) |
| Cathedral | Sacristy under carved altar | EncounterPropArt altar |
| Necropolis | Royal box | EncounterPropArt chest |
| Abyss | Throne fragment between runes | EncounterPropArt relic |

Use the old 26–36 logical-pixel width / 19–22 height envelope and exact anchor. Aspect ratio preserved; the actual small body may be narrower than the old box. Use a restrained native contact shadow limited to the body instead of the large opaque placeholder oval. Forest root uses its existing built-in shadow. No new indicator before discovery. No changes to any original authored pixels, body silhouette, world collision, side-secret definitions, coordinates, discovery 115, interaction 29, reward gold20/XP8 or one-time logic. The ordinary quest-site branch and content agent's separate Forest clue are untouched.

## Native proof

- `QA_WIDTH=390 node tests/side-secret-vessels-native.cjs ../gb-release-cache-baseline /tmp/gb149-cache-native-proof.png`: PASS 56 paired actual states, 32 native frames, 8 exact one-time rewards.
- `QA_WIDTH=844 node tests/side-secret-vessels-native.cjs ../gb-release-cache-baseline /tmp/gb149-cache-native-landscape.png`: PASS same counts.
- Full native pixels outside the original local cache footprint are identical, including Huntress and real Forest/Cave world. Completed caches and unrelated ordinary quest sites are pixel-identical. Actual discovery, offer, completion, marker and ledger state paired. Compare real game crops, not concepts. Chrome/iPhone hardware not tested in this isolated harness.
- Existing `node tests/style-reference-lock.cjs`: PASS 374 exact original native references (no rebaseline).
- Existing `node tests/side-quests.cjs`: PASS eight actual map runs, all original discovery/offer/refusal/quest combat/collection/one-time reward/failure and cleanup conditions.
