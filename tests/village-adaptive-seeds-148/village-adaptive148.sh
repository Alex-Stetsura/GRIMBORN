#!/usr/bin/env bash
set -euo pipefail
checkout="$(realpath "$1")"; out="$(realpath -m "$2")"; base="$(realpath "$(dirname "$0")/..")"
mkdir -p "$out"
for offset in 5 6; do
  env BALANCE_DIFFICULTY=1 BALANCE_MAP=2 BALANCE_HERO=0 BALANCE_LEGAL_PROFILE=prepared BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=0 BALANCE_SEED_OFFSET="$offset" AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 AUDIT_FOREST_PREVIOUS="$base/results/forest-d1-h0.json" AUDIT_CAVE_PREVIOUS="$base/results-142/cave-earned-h0-d0.json" AUDIT_ADAPTIVE=1 node "$base/tests/village-adaptive148.cjs" "$checkout" "$out/village-adaptive-barb-offset${offset}.json" 1
 done
