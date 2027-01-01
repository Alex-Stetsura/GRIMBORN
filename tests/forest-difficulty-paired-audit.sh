#!/usr/bin/env bash
# Run from any directory. Source checkout and results directory are explicit.
# Existing legal campaign harness drives actual unlock-safe class purchases,
# selections of displayed weapon path and real upgrades. Same seed pairs across
# two difficulties; one deterministic policy, not fitted human performance.
set -euo pipefail
checkout="$(realpath "$1")"
out="$(realpath -m "$2")"
mkdir -p "$out"
for difficulty in 0 1; do
  for hero in 0 2; do
    goal=blades
    [[ "$hero" == 2 ]] && goal=multi
    env BALANCE_DIFFICULTY="$difficulty" BALANCE_MAP=0 BALANCE_HERO="$hero" \
      BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 \
      BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 \
      BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL="$goal" AUDIT_GOAL_FOLLOW=1 \
      AUDIT_FOREST_BUDGET=660 node "$checkout/tests/legal-campaign-audit.cjs" \
      "$checkout" "$out/forest-d${difficulty}-h${hero}.json" 2
  done
done
