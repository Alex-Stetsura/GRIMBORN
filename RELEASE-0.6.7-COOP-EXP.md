# TEST1 · 0.6.7 · Original campaign co-op (experimental)
Two-player host-authoritative test, separate public room server /campaign.html.
The host executes the actual solo engine, not the former mini-arena engine.
No HTTP operation advances or blocks host time. Guest sends only inputs;
host sends snapshots. The local guest predicts movement and interpolates
authoritative positions/projectiles while using the original art renderer.
Original two maps (forest/cave), native heroes, weapons, passive choices,
bosses every 3 minutes, 30-minute final guardian, a shared 300-unit tether
and allied revive. Shared XP, independent level choices/weapon cooldowns.
For the test, all available heroes and ultimate scroll are enabled at zero
permanent ranks. No solo save writes or permanent rewards. Solo-only
Morbius secret duel is disabled; shared side activities and UI are host-led.
Guest may see interpolation corrections on high-latency relay fallback;
physical two-phone LAN and full 30-minute human balance remain unverified.
The old short arena is still available at /coop-native.html.
