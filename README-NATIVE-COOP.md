# GRIMBORN online arena TEST1 (ROOM-2)
The public test is a separate, bounded cooperative run using **the original GRIMBORN renderer, sprites, terrain, location geometry, character IDs and attack categories**; unlike ROOM-1 it is not the primitive network demonstration.
- Two selectable arenas: Forest of the Damned and Cave, three waves each, different mobs, area attacks and final mini-guardian.
- Ten selectable native hero IDs and class-specific basic attacks; autoattacks, dash, team XP, each player's upgrade choices, revival and server-owned enemy/HP state.
- Max distance 300 world units. Server resolves movement through the exact solo collision geometry and clamps combined movement without crossing obstacles. Both players can move together and have their own hero; the shared camera fits them at maximum separation.
- Room code remains six random characters. A single HTTPS link is the entry point; no invitation copying. Public rooms do not use solo saves or permanently grant rewards. The prototype is not a full campaign port; full weapon/passive trees, story, all 8 maps, original long-run schedule and permanent progression remain to be integrated.
- The room authority is a Worker with D1 and CAS state update, fixed 30Hz steps with a bounded catch-up per 10Hz client sync. It does not trust client HP, coordinates or damage. Native UI renders original assets and interpolates snapshots. Clients send only direction/dash/upgrade intent. Unused rooms expire, credentials are hashed, no stored device or player identities.
- Deployment: build from original repo files, run `node server/native/bundle.mjs . /tmp/grimborn-native-worker.mjs` from repository root, attach D1 as DB, apply server/native/0001_native_rooms.sql before public deployment. Existing ROOM-1 database is unchanged.

## Balance sample
18 scripted encounters: four active teams per arena on Wanderer won in 219–254 s (forest) / 229–232 s (cave); idle Warrior teams lost both, and eight further active Warrior/Nightmare runs yielded 7/8 wins. Full mechanical tests validate all classes, three difficulties, original obstacle collision and 300-unit tether, revival and upgrades. Bot results are not human-device results.

### Phone performance update (published server v4)
Original pixel sprites retained; fixed mobile backing cap, cached terrain and projectiles, lower overdraw, immediate presentation-only local motion with authoritative correction, 30 Hz local simulation in direct mode and automatic room-code WebRTC negotiation. HTTP relay remains a fallback when a direct channel cannot be established. FPS/network mode visible; physical two-phone performance not confirmed. No new audio.

### Phone follow-up (published v5)
Restored original solo lighting, local camera and native 1:2/1:3 canvas scale; no dynamic pixel allocation due to partner distance. Offscreen partner marker retains 300-unit tether. Render animation clock independent of network snapshots; presentation-only local motion and interpolation. Two public browser clients measured 60 rendered FPS in the test while HTTP fallback was ~3–4 updates/sec and 129–350 ms; physical iPhone FPS and direct path remain unverified. Direct mode still negotiates by the same room code; fallback explicitly announced.
