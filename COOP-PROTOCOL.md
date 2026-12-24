# GRIMBORN • experimental two-player combat arena (GB1 / combat-1)

Open `coop.html` on both devices, preferably on the same Wi‑Fi.
1. Host chooses **Создать комнату**, shares or copies a private invitation link to the guest.
2. Guest opens invitation link, then creates answer and sends it back privately (or manually pastes invitation after choosing **Присоединиться**).
3. Host pastes answer and presses **Подключить гостя**.
4. Both can control their heroes with directional buttons (hold to move) or WASD. Host plays the melee Guardian; guest plays the ranged Caster. Attack is automatic.
5. In **Склеп двух клятв** defeat three waves (48 monsters in total). A fallen hero revives at 45 HP if the other stays within range for 2.5 seconds; both fallen lose. Between waves living heroes regain 15 HP. The final result is shared; reset to start another round.
6. **Локальная тренировка · с ИИ** runs the identical mini-arena but with an AI teammate, no network/RTC. Use this to test the combat independently of LAN restrictions.

This is an experimental host-authoritative **mini combat scene**, not the full GRIMBORN campaign, matchmaking, rewards/progression, or Bluetooth support. It does not read or write campaign saves or localStorage.

## Network/simulation contracts
- GB1 JSON/Base64URL invitation, 128-bit random session ID, one application-only SDP section, required DTLS fingerprint and ICE credentials; bounded code/SDP. At least one syntactically usable host candidate (IPv4, IPv6 or mDNS, valid component/protocol/port) is required after gathering; otherwise creating/accepting the code fails clearly. Candidate presence is necessary, not proof of network reachability. Candidate-less codes are rejected before creating a peer or changing its remote description.
- Codes and messages carry `scene:"combat-1"` independently of GB1 framing. Both clients must run the same arena release. Old beacon-only codes are rejected rather than silently accepting incompatible state.
- Ordered data channel labeled `grimborn-coop-arena-v1`; role-specific exact schemas, version/session/scene checks, 4096-character packet cap and monotonic sequence. Guest can send hello / bounded direction only; host can send welcome / bounded world snapshots only. No client-supplied HP, damage, world, attack or rewards; guest receives host snapshots as authoritative.
- Host runs at fixed 30 Hz, snapshots 10 Hz; guest intent 10 Hz, remote max 40 Hz, dead-man timeout 18 ticks; no elapsed-wall-clock catch-up. Backpressure cap. Terminal world sent reliably before simulation stops; short bounded retry if backpressured. The world cap is 18,000 ticks (10 simulation minutes), 12 live enemies, 48 total monsters, three enemy archetypes, integer bounded positions/HP/cooldowns/attack direction, no duplicate IDs. Strict nested snapshot validation protects guest renderer. Snapshot transport reliable in this tiny demo; use coalesced/unreliable snapshots and separate reliable event stream when adding full battle.
- Arena transition is pure deterministic code independent of browser, campaign and transport. Host controls player movement/obstacle collision, enemy target selection, bounded navigation graph, spawn schedule, autoattacks, hits/health/cooldowns, death/revive and win/fail. AI practice uses the same movement and combat rules. 
- Host has bounded 90-second direct connection/handshake deadline from accepting answer. Guest has separate 900-second (15 minute) window to deliver answer; once ICE connects/channel opens, 90-second handshake deadline supersedes that window. Existing deadlines cannot be extended by repeated channel events. Disconnect resets transport/state entirely; no solo side effects. Host owns a volatile scene, not an authenticated anti-cheat system.

## Network limits and privacy
No signaling server/third-party STUN/TURN; remote NAT, client-isolated Wi-Fi and browser restrictions can prevent connection. Invitation/answer contain temporary network candidates and security parameters; exchange only privately with known participants. No camera, microphone, analytics, localStorage or campaign save. WebRTC encrypts transport, but manual code exchange itself is not a trusted identity service. A peer can replace a code, so share only with the intended person.

## Path from prototype to campaign
1. Replace global `player` reads with owner-ID indexed state; command/intention queue for movement/attacks/ability. Each tooltip/menu can pause local single-player, but live host must continue simulation while guest reads or changes loadout.
2. Host owns world tick, deterministic random seed/spawn schedule, AI, collision, health, cooldowns, item/effect ownership. Client input applies only to its own player; clients predict movement and reconcile to host snapshots. Use entity IDs, time stamps, capped state deltas, snapshots at measured bandwidth.
3. Explicit authoritative shared/asymmetric item, XP, reward and resurrection decisions. Rewards validation and persistence need separate policy; do not write solo save from untrusted network state.
4. Add authenticated matchmaking/signaling, reconnection, role changes, session lifecycle, STUN/TURN deployment and different network tests. For native game distribution evaluate platform-specific local network/Bluetooth APIs independently; browser version intentionally uses WebRTC only.

## Connection usability update
- Private invite URL uses a local fragment, not a server-side signaling service; the guest pre-fills the code and strips the fragment at startup. Native share sheet or copy fallback; paste button supports system clipboard with manual fallback. The response is still a code delivered to the original host tab (which must stay open). Guest has 15 minutes instead of 2; handshake 90 seconds instead of 25. Combat and protocol schemas unchanged.

## Verification
- `node tests/coop-arena.cjs`: deterministic immutable transition, valid/bounded worlds, same practice AI/movement wins all 48 with repeatable strategy, column collision, actual damage, autoattack, revive, loss/win, snapshot size and malicious bounds.
- `node tests/coop.cjs`: protocol validation, role-specific packets, guest HP/damage spoof rejection, paired RTC transport double through actual Lobby handshake/inputs/enemy snapshots/terminal state, ICE candidate checks and connection/handshake deadline tests.
- `node tests/coop-ui.cjs`: DOM double tests manual exchange controls, copy, ready/input/cancel and local practice mechanics/HUD without RTC.
- `node tests/coop-browser.js`: optional real browser two-context smoke test requires Playwright plus local installed Chromium; local sandbox binary link is missing. In the published 0.5.0 cloud Chrome test two pages completed manual offer/answer generation but both descriptions contained zero ICE candidates and connection failed. 0.5.1 reports this condition before creating unusable codes. Root cause was not established. The combat release still needs real two-device LAN verification (Safari–Safari, Safari–Android, reconnect/isolated Wi-Fi). A local practice victory is **not** evidence of network connectivity.

WebRTC specification: https://www.w3.org/TR/webrtc/
