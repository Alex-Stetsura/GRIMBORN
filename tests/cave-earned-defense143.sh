#!/usr/bin/env bash
set -euo pipefail
checkout="$(realpath "$1")"; out="$(realpath -m "$2")"; base="$(realpath "$(dirname "$0")/..")"
mkdir -p "$out"
for hero in 0 2; do
  goal=blades; previous="$base/tests/forest-difficulty-paired-reports/forest-d1-h0.json"
  if [[ "$hero" == 2 ]]; then goal=multi; previous="$base/tests/huntress-warrior-policy-reports/huntress-warrior-policy-1-seed-4.json"; fi
  for policy in 0 1; do
    env BALANCE_DIFFICULTY=1 BALANCE_MAP=1 BALANCE_HERO="$hero" BALANCE_LEGAL_PROFILE=prepared BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL="$goal" AUDIT_GOAL_FOLLOW=1 AUDIT_PREVIOUS_FILE="$previous" AUDIT_DEFENSE_OPENING="$policy" node "$base/tests/cave-earned-defense143.cjs" "$checkout" "$out/cave-defense-h${hero}-p${policy}.json" 1
  done
done
