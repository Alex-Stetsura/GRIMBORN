# TEST1 co-op 0.6.12 — room entry
WebSocket is the recommended default, direct STUN remains optional.
Single-flight connection prevents duplicate taps and preserves the entered code after a rejected entry. Normalizes pasted codes and Russian lookalike characters.
A 192-bit request credential, hashed server-side, makes duplicate create/join recover the same room and role after a lost response. Legacy client protocol remains compatible. Mobile room lease is now 90 seconds to accommodate temporary Safari suspension. Real room limits and role authorization remain.
