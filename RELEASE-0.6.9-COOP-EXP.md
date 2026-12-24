# TEST1 0.6.9 · direct WebRTC + STUN
Host original campaign remains authoritative; guest interpolation/relay
from 0.6.8 preserved. Both participants choose direct connection explicitly
via the lobby control (with a notice that STUN and the peer receive network
addresses). Cloudflare public STUN discovered numeric server-reflexive ICE
candidates alongside LAN/mDNS host candidates. The existing authenticated
six-character signaling room remains; no microphone, camera, TURN service,
paid hosting or third-party game state. Only room peers get SDP; server
stores it while negotiating then clears it. Legacy host-only arena unchanged.
Campaign direct data channel is unordered with at most one retransmission;
complete latest snapshots, repeated numbered input, ~15Hz direct snapshots.
Connection uses server relay if ICE doesn't connect (bounded initial
negotiation). If established direct drops, campaign transitions once
to relay, preserving match clock, host simulation and player tokens.
HUD displays direct/relay, when available LAN/P2P candidate type and
selected pair RTT, plus actual received snapshots/sec for guest.
Automated SQLite Worker + mocked WebRTC sessions: consent mismatch and
private srflx/TURN rejection, direct commit with STUN-shaped SDP,
unordered bounded retries, one-way failover without reset, legacy fence.
Real two-phone direct path is not yet verified.
