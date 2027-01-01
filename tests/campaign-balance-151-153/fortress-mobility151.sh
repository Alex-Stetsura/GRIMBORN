#!/usr/bin/env bash
set -euo pipefail
checkout="$(realpath "$1")"; out="$(realpath -m "$2")"; base="$(realpath "$(dirname "$0")/..")"
mkdir -p "$out"
for difficulty in 0; do
  env BALANCE_DIFFICULTY="$difficulty" BALANCE_MAP=4 BALANCE_HERO=2 BALANCE_LEGAL_PROFILE=prepared BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=0 BALANCE_SEED_OFFSET=5 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=multi AUDIT_GOAL_FOLLOW=1 AUDIT_FOREST_PREVIOUS="$base/results-140/huntress-warrior-policy-1-seed-4.json" AUDIT_CAVE_PREVIOUS="$base/results-142/cave-earned-h2-d0.json" AUDIT_VILLAGE_PREVIOUS="$base/results-149/village-huntress-offset5-p0.json" AUDIT_SWAMP_PREVIOUS="$base/results-151/swamp-wanderer-h2-offset5.json" AUDIT_EARLY_SPEED=1 node "$base/tests/fortress-mobility151.cjs" "$checkout" "$out/fortress-mobility-h2-offset5-d${difficulty}.json" 1
 done
