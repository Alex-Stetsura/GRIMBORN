#!/usr/bin/env bash
# Exact .140 checkout and results directory. Runs sequentially, two per
# controller; existing two seeded RNG routes and same legal 660 profile.
set -euo pipefail
checkout="$(realpath "$1")"
out="$(realpath -m "$2")"
wrapper="$(dirname "$(realpath "$0")")/forest-huntress-control-audit.cjs"
mkdir -p "$out"
for policy in 0 1; do
  for seed in 4 5; do
    env BALANCE_DIFFICULTY=1 BALANCE_MAP=0 BALANCE_HERO=2 BALANCE_AUTO=1 BALANCE_FOCUS=1 \
      BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 \
      BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 BALANCE_SEED_OFFSET="$seed" \
      AUDIT_ROOT_AWARE=1 AUDIT_GOAL=multi AUDIT_GOAL_FOLLOW=1 AUDIT_FOREST_BUDGET=660 \
      AUDIT_HUNTRESS_CONTROL="$policy" node "$wrapper" "$checkout" "$out/huntress-warrior-policy-${policy}-seed-${seed}.json" 1
  done
done
