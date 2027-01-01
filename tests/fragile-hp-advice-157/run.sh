#!/bin/bash
set -euo pipefail
side="$1"; hero="$2"; build=gravebind; recall=0; [[ "$hero" == 7 ]] && build=veilward && recall=1
ROOT=/workspace/scratch/4ad86e4341f6/gb-hp-advice-157-$side
cd "$ROOT"
env BALANCE_DIFFICULTY=0 BALANCE_MAP=0 BALANCE_HERO="$hero" BALANCE_BUILD="$build" BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_GROUND_WARN=1 BALANCE_SUSTAIN=1 BALANCE_EVOLUTION_AWARE=1 BALANCE_BOSS_FOCUS=1 BALANCE_SEED_OFFSET=4 AUDIT_ROOT_AWARE=1 AUDIT_GOAL=blades AUDIT_GOAL_FOLLOW=1 AUDIT_NO_BUDGET=1 AUDIT_MALKAR_RECALL="$recall" node /tmp/gb-hp-advice-157/full-run.cjs "$ROOT" "/tmp/gb-hp-advice-157/$side-$hero.json" 1
