#!/usr/bin/env bash
set -euo pipefail
checkout="$(realpath "$1")"; out="$(realpath -m "$2")"; base="$(realpath "$(dirname "$0")/..")"
mkdir -p "$out"
for offset in 5 6; do
  for policy in 0 1; do
    env BALANCE_DIFFICULTY=1 BALANCE_MAP=2 BALANCE_HERO=2 BALANCE_LEGAL_PROFILE=prepared BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=0 BALANCE_SEED_OFFSET="$offset" AUDIT_ROOT_AWARE=1 AUDIT_GOAL=multi AUDIT_GOAL_FOLLOW=1 AUDIT_FOREST_PREVIOUS="$base/results-140/huntress-warrior-policy-1-seed-4.json" AUDIT_CAVE_PREVIOUS="$base/results-142/cave-earned-h2-d0.json" AUDIT_EARLY_DEFENSE="$policy" node "$base/tests/village-huntress149.cjs" "$checkout" "$out/village-huntress-offset${offset}-p${policy}.json" 1
  done
done
