#!/usr/bin/env bash
# Exact stable .142 checkout, dedicated results directory.
# 4 sequential Cave runs; source unchanged. Verified Forest audit artifacts
# supply identical earned context for the two heroes.
set -euo pipefail
checkout="$(realpath "$1")"
out="$(realpath -m "$2")"
base="$(realpath "$(dirname "$0")/..")"
mkdir -p "$out"
for hero in 0 2; do
  goal=blades
  previous="$base/results/forest-d1-h0.json"
  if [[ "$hero" == 2 ]]; then
    goal=multi
    previous="$base/results-140/huntress-warrior-policy-1-seed-4.json"
  fi
  for difficulty in 0 1; do
    env BALANCE_DIFFICULTY="$difficulty" BALANCE_MAP=1 BALANCE_HERO="$hero" \
      BALANCE_LEGAL_PROFILE=prepared BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 \
      BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 \
      BALANCE_BOSS_FOCUS=1 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL="$goal" \
      AUDIT_GOAL_FOLLOW=1 AUDIT_PREVIOUS_FILE="$previous" \
      node "$base/tests/cave-earned-progression-audit.cjs" "$checkout" "$out/cave-earned-h${hero}-d${difficulty}.json" 1
  done
done
