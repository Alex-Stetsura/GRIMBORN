# TEST1 0.6.8 · faster guest stream
The original host simulation, graphics and combat formulas remain intact.
Old server relay serialized HTTP round-trips (production sample ~185ms average,
up to 442ms). New relay issues fresh requests every 100ms with a strict
three-flight bound; newest sequence wins and repeated snapshots are skipped.
Column-dictionary frames preserve state and reduced a 130-enemy fixture from
41,997 to 20,723 bytes. Compatible with raw-frame older campaign clients.
Guest presentation runs on a monotonic time buffer, interpolates moving
entities and extrapolates native projectile velocities; cached entity
identities, 10Hz HUD, predicted local position with bounded historical
correction, anticipated attack poses only (no predicted hits, health or XP).
A 60Hz synthetic stream with 90-220ms jitter, dropped/out-of-order frames
had no motion holds after warm-up; 210ms mocked request RTT sustained ~10Hz
at 3 in flight. Host and guest original campaign tests and mailbox validation
pass. Real Wi-Fi/iPhone latency remains to be measured with two phones.
Voluntary exit now distinguishes leaving from both heroes dying.
