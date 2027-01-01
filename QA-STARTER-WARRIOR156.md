# TEST.156 fresh starter Warrior diagnostic — Forest

Exact source: 29aea48f78e014fa8c8a44657bc9eb1e2df0ef29, tree 7a3f1f4d66b0aed51361976c44a2a9fcf62c6652; clean before and after. Neither gameplay source nor published build was changed. Controller uses the existing real-engine Node VM harness (390×844 simulated viewport, 25Hz update, 0.28s reaction). Not a physical iPhone test or human win-rate estimate.

Predeclared shared seed offset4 = 12764594, based on the .139 660-rank paired Warrior archive (Barbarian won at 35:37, min alive ratio .495). The .139 fresh Wanderer archive had Barbarian/default blades 2/2 wins, Necromancer/default bolt 0/2, default blades 0/2, gravebind blades 1/2. Those older runs are separate builds/difficulties, not strict A/B evidence. Chose Barbarian/default and Necromancer/gravebind, legal blades route for both, existing auto/focus/cover/night/ground/sustain/evolution/boss/root-aware policy. One attempt each, serial; no retry. Zero initial permanent ranks and gold enforced, no map or hero unlock fixture, no forced upgrades. Necromancer archetype selected through actual HeroBuilds.choose; weapon goals selected through actual pause UI; choices recorded from actual offered cards.

Reproduce from exact checkout:
```
for spec in '0 default barbarian' '1 gravebind necromancer'; do
  read -r hero build name <<< "$spec"
  env BALANCE_DIFFICULTY=1 BALANCE_MAP=0 BALANCE_HERO="$hero" BALANCE_BUILD="$build" \
    BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
    BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 \
    BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 \
    AUDIT_NO_BUDGET=1 node tests/legal-campaign-audit.cjs . "/tmp/gb-starter-balance-156/$name.json" 1
done
```

| Hero | Time | Kills | Level | Bosses | Guardian | Min alive HP ratio | HP loss events | Seconds under 30% HP | Fatal |
|---|---:|---:|---:|---:|---|---:|---:|---:|---|
| Barbarian/default | 20:37.72 | 7596 | 38 | 6/6 | not spawned | .023 | 153 | 164.64 | ordinary Blood Demon/contact |
| Necromancer/gravebind | 17:12.44 | 5873 | 35 | 5/5 | not spawned | .079 | 88 | 64.64 | ordinary Fallen Knight/contact |

Both achieved legal Клинки жнеца and additional evolutions. Barbarian selected 3 regen, 2 armor, 2 vampirism, 1 health; final regen .63 armor .24, HP200 max. HP at 16–20 min: 179,145,141,81,22. Fatal contact HP before5.285 resolved9.122. Necromancer selected 2 regen, 2 armor, 2 vampirism, 1 shadow step; final regen .59 armor .14, HP130 max. HP at 13–17 min: 76,58,71,48,22; fatal contact HP before11.235 resolved12.189. Both defeated every recurring boss actually encountered. No final Guardian outcome was obtainable because both died before spawn; don't describe either as a boss defeat. Actual offers and selected options retained in JSON.

These runs show substantial ordinary sustained contact pressure on this fresh Warrior seed and policy. They do not show whether an escape path existed at either final contact, whether all builds are fair, whether ordinary hits violate visual warning geometry, or a class-wide defect. The next comparison should preserve actual offers and examine movement/survival policy and local ordinary crowd/contact corridor/escape around the two fatal mob types, not change all enemy stats. Existing .139 prepared archive and Huntsress policy variation justify preserving class-specific legal build decisions. No blanket nerf or buff proposed.

Raw SHA256:
- barbarian.json 0c9e56448e5096421183e5a0d06ece3aa29448b6a89635fdadc4a18e8d281dfd
- necromancer.json 93bb2c57115d033c4ddb926a361f1980b0b023912d5cb4a66f135669aa410f02

## Targeted contact geometry follow-up

Native real-engine contact audit PASS 28/28: Blood Demon/Barbarian, Fallen Knight/Necromancer, 22 and 60 Hz, seven scenarios each. Actual Forest ordinary spawn rolls, real death clocks, nearby legal terrain, controlled crowd counts 62/52 from last recorded minute (not reconstruction of actual lethal crowd). Standing overlap at radius 9 hits; initial radius 13.05 does not hit first frame. Legal walk and dash escape with no contact, both alone and in rear crowds with an open corridor. Half-second walk distances 36/39 and dash distances 72.72/78.78 identical at both rates. Pre-positioned close surround remains harmful (hit radii 8.316–10.766); player still travels 36/39, all actual hits strictly less than 13 and no terrain obstruction. No discovered discrepancy in these fixtures, not proof that the fatal runs had escape or all crowd balance is fair.

Reproduce: `node tests/starter-balance-156/contact156.cjs . /tmp/contact156.json`. Saved raw JSON SHA256 a362036526f373e1d42c923e3c856ca1be9cee1d33adfb2c5f11c68a58dd60c9. No runtime edits or balancing changes.
