# GRIMBORN • experimental two-player connection (GB1)

Open `coop.html` on both devices, preferably on the same Wi‑Fi.
1. The host chooses **Создать комнату**, copies invitation to the guest privately.
2. Guest chooses **Присоединиться**, pastes invitation, creates answer and sends it back privately.
3. Host pastes answer and presses **Подключить гостя**.
4. Both can control their respective beacons via held directional buttons or WASD, and disconnect.

This is a **networking test scene**, not co-op campaign, combat, progression, or Bluetooth support.
No signaling server/third-party STUN/TURN, so remote NAT, client-isolated Wi-Fi and browser restrictions can prevent connection. Invitation/answer contain temporary network candidates and security parameters; users must exchange them privately with known participants. No camera, microphone, analytics, localStorage or campaign save. WebRTC encrypts the connection in transit; the manual code exchange itself is not a trusted identity service. A peer can replace a code, so share only with the intended person.

## Network/simulation contracts
- GB1 JSON/Base64URL invitation, 128-bit random session ID, one application-only SDP section, required DTLS fingerprint and ICE credentials; bounded code/SDP.
- Ordered data channel labeled `grimborn-coop-v1`; role-specific exact schemas, version/session checks, size cap and monotonic sequence. Guest can send hello / bounded direction only; host can send welcome / bounded host snapshots only. Guest-supplied state cannot mutate the host world arbitrarily; guest receives host snapshots as authoritative.
- Host runs at a fixed 30 Hz, position snapshots 10 Hz; guest intent 10 Hz, remote max 40 Hz, dead-man timeout 18 ticks; no elapsed-wall-clock catch-up. Backpressure cap. Snapshot transport reliable in this tiny demo; use coalesced/unreliable snapshots and separate reliable event stream when adding battle.
- Disconnect resets the transport/state entirely; no solo side effects. Current host is the authority for a single volatile scene. Not an authenticated anti-cheat system.

## Architecture path from demo to battle
1. Replace global `player` reads with owner-ID indexed state; command/intention queue for movement/attacks/ability. Each tooltip/menu can pause local single-player, but the live multiplayer host must continue simulation while a guest reads or changes loadout.
2. Host owns world tick, deterministic random seed / spawn schedule, AI, collision, health, cooldowns, and item/effect ownership. Client input applies only to its own player; clients predict movement and reconcile to host snapshots. Use entity IDs, time stamps, capped state deltas, snapshots at a measured bandwidth budget.
3. Explicit authoritative shared/asymmetric item, XP, reward and resurrection decisions. Rewards validation and persistence need a separate policy; do not write solo save from untrusted network state.
4. Add authenticated matchmaking/signaling, reconnection, role changes, session lifecycle, STUN/TURN deployment and different network tests. For native game distribution evaluate platform-specific local network/Bluetooth APIs independently; the present browser version intentionally uses WebRTC only.

## Verification
`node tests/coop.cjs` validates protocol/limits/determinism/dead-man behavior and runs the actual Lobby with paired ordered transport doubles, including the host–guest handshake and snapshots.
`node tests/coop-browser.js` can run two local Chromium contexts against the separate page on localhost (requires Playwright plus a browser install; optionally set CHROMIUM_PATH). The sandbox's Chromium package references a missing executable, so this real-browser test could not run here. On real devices test Safari–Safari, Safari–Android and interrupted/isolated Wi-Fi before presenting as working co-op beyond an experimental prototype.

WebRTC specification: https://www.w3.org/TR/webrtc/
