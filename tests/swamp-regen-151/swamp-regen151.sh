#!/usr/bin/env bash
set -euo pipefail
checkout="$(realpath "$1")"; out="$(realpath -m "$2")"; base="$(realpath "$(dirname "$0")/..")"
mkdir -p "$out"
for hero in 0 2; do
  goal=blades; forest="$base/results/forest-d1-h0.json"; village="$base/results-148/village-adaptive-barb-offset6.json"; offset=6
  if [[ "$hero" == 2 ]]; then goal=multi; forest="$base/results-140/huntress-warrior-policy-1-seed-4.json"; village="$base/results-149/village-huntress-offset5-p0.json"; offset=5; fi
  cave="$base/results-142/cave-earned-h${hero}-d0.json"
  env BALANCE_DIFFICULTY=1 BALANCE_MAP=3 BALANCE_HERO="$hero" BALANCE_LEGAL_PROFILE=prepared BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=0 BALANCE_SEED_OFFSET="$offset" AUDIT_ROOT_AWARE=1 AUDIT_GOAL="$goal" AUDIT_GOAL_FOLLOW=1 AUDIT_FOREST_PREVIOUS="$forest" AUDIT_CAVE_PREVIOUS="$cave" AUDIT_VILLAGE_PREVIOUS="$village" AUDIT_EARLY_REGEN=1 node "$base/tests/swamp-regen151.cjs" "$checkout" "$out/swamp-regen-h${hero}-offset${offset}.json" 1
 done
