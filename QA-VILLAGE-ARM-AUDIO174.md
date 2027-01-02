# Village Guardian transformation audio — TEST.174 candidate

Exact baseline TEST.173 (`55784ea03a16cc808160421dc675650ff0a98ba2`). The existing
Blood Elder detachment spawns a native independent mini-boss with its own
health and attacks. Native `boss:spawn` used the same leather/growl pair as
a generic boss. It already emits a separate phase cue. This change replaces
**only the material pair on the actual detached arm spawn** with a short
bone crack and weighted impact, retaining its existing noise accent, source
budget and event timing. It uses the original shared Foley atlas, not a new
sample, music, synth layer, timer, or per-frame effect. The shared 24-voice
priority and existing rate limiter remain identical.

The branch checks the actual arm reference, the Village Guardian and its
committed detachment flag. No change to ordinary boss sound, the Guardian's
phase/attack cues, arm health/movement/attack, visuals, damage, loot or RNG.

## Evidence

`node tests/village-arm-audio174.cjs --compare <exact TEST.173 checkout>`
loads the actual index game scripts and instruments the before/after graph
at the original `boss:spawn` listener (no new game event). 16 paired cases:
390×844, 844×390; 22/60Hz; muted/enabled; crossing phase II or crossing two
thresholds with one actual accepted hit. Controlled player/Guardian fixture,
not an organic full boss victory. Native damage, phase advance, separate
arm warning/death, single detachment, ordinary pause/resume and repeated
draws were exercised. All 112 state, render-trace, profile/storage snapshots
per revision exact; one committed detachment per case. The eight audible
cases replaced exactly two of the three existing material sources; the
unchanged noise source (including cursor) and all non-target graph sources
were byte-exact. Muted cases produced no target cue. Both revisions had two
shared buffers / two contexts across the two orientations.

Baseline leather offset 4.162 / low-pass 768 Hz; growl offset 11.202 /
627.2 Hz. Candidate bone offset 3.282 / 2050 Hz; mass offset .642 / 610 Hz.
The noise source and 0, .003, .12 second event-relative starts are unchanged.
First transient is shorter; total existing voice count is unchanged.

Paired native JSON SHA256:
`6d9126a6148075be18c1ef684dd763c14265979c4fb724868b919ed6818d618a`.
Candidate audio.js SHA256:
`ba1d8bf543a0566d7abb69db11d92257903465d924994577be26411716e6fd1a`.

This is a deterministic engine/audio-graph test, not a subjective listening,
actual browser audio capture or physical iPhone test. No visual/performance
claim.
