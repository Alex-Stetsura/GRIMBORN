# TEST1: persistent fallback transport (experiment)

- Direct WebRTC negotiation including STUN remains first choice. If the
  room commits relay, the active campaign attempts a same-origin WebSocket.
  HTTP remains fallback if the upgrade isn't available, no valid ACK arrives
  for two seconds, or the socket closes. Neither transport change restarts the
  campaign, its host simulation, nor guest prediction.
- One existing room token in a WebSocket subprotocol header, never URL query.
  The server chooses only the fixed protocol name; the token is not echoed.
  Origin and room/role checked before upgrade. Only authoritative host frames
  and bounded guest intents accepted. Expiry/role guards on every transactional
  mailbox exchange, longer heartbeat separately.
- D1 provides the cross-isolate mailbox: do not assume both clients share a
  Worker instance. Publish and read in the same D1 batch, monotonic latest
  mailbox sequences, suppress unchanged payloads at SQL read. This is not a
  substitute for a dedicated real-time room service (Durable Objects, etc.).
  D1 still bounds throughput/latency; true push on peer arrival, dedicated
  coordination and a live physical two-phone test remain future work.
- Client sends at most every 80 ms, two outstanding ACKs, backpressure skips
  snapshot construction. Server has one pending newest packet alongside one
  processing exchange and sends only bounded responses. Server rate cap 24/s.
- The HUD identifies direct/P2P/LAN, WebSocket, or HTTP server and measures
  application acknowledgement time, not rendering FPS. No claim that WebSocket
  reaches a given rate on deployed Cloudflare infrastructure.

Tests:
```
node server/native/bundle.mjs . /tmp/grimborn-ws-worker.mjs
node server/native/test-websocket-worker.mjs /tmp/grimborn-ws-worker.mjs
node tests/campaign-mailbox-socket.cjs
node tests/campaign-coop.cjs
node tests/campaign-stream.cjs
node server/native/test-campaign-worker.mjs /tmp/grimborn-ws-worker.mjs
node server/native/test-rtc-worker.mjs /tmp/grimborn-ws-worker.mjs
```
