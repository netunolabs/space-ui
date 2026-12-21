#!/usr/bin/env bash
# The quality gate of the kit and the docs.

# shellcheck source=scripts/quality/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

cd "$QUALITY_ROOT" || exit 2

BIN="$QUALITY_ROOT/node_modules/.bin"
CFG="$QUALITY_ROOT/scripts/quality/config"
SRC=(registry/ui registry/ai-chat registry/app registry/faces registry/lib registry/setup docs/src)

# Stories are the visual test bench: they stay out of the gate.
IGNORED=('**/*.d.ts' '**/*.stories.tsx')

preflight() {
  local failed=0 dir count
  if [ ! -d "$QUALITY_ROOT/node_modules/typescript" ] || [ ! -x "$BIN/oxlint" ]; then
    echo "the dependencies are not installed (just install)."
    failed=1
  fi
  for dir in "${SRC[@]}"; do
    count="$(find "$QUALITY_ROOT/$dir" -type f \( -name '*.ts' -o -name '*.tsx' \) 2>/dev/null | wc -l | tr -d ' ')"
    if [ "$count" -lt 1 ]; then
      echo "$dir: no TypeScript file; the gate would check nothing."
      failed=1
    else
      echo "$dir: $count TypeScript files."
    fi
  done
  return "$failed"
}

in_dir() {
  local dir="$1"
  shift
  (cd "$dir" && "$@")
}

step "preflight: dependencies and code" preflight

# From the config folder, or Biome also finds the root biome.json.
step "biome: complexity 15, params 4, React" in_dir "$CFG" "$BIN/biome" lint \
  --config-path=biome.gate.jsonc --diagnostic-level=error --max-diagnostics=none \
  --reporter=summary "${SRC[@]/#/$QUALITY_ROOT/}"

OXLINT_IGNORE=()
for glob in "${IGNORED[@]}"; do OXLINT_IGNORE+=(--ignore-pattern "$glob"); done
step "oxlint: file 400, function 100, nesting" "$BIN/oxlint" -c "$CFG/oxlint.size.jsonc" \
  "${OXLINT_IGNORE[@]}" "${SRC[@]}"

step "oxlint: typed rules" env "OXLINT_TSGOLINT_PATH=$BIN/tsgolint" \
  "$BIN/oxlint" -c "$CFG/oxlint.types.jsonc" --type-aware "${OXLINT_IGNORE[@]}" "${SRC[@]}"

step "tsc: unused, implicit return" node "$CFG/tsc-flags.mjs"

step "knip: files, exports, dependencies" "$BIN/knip" \
  --config "$CFG/knip.jsonc" --no-progress --no-config-hints

step "depcruise: orphans, cycles and layers" "$BIN/depcruise" "${SRC[@]}" \
  --config "$CFG/depcruise.cjs" --output-type err

SG_GLOBS=()
for glob in "${IGNORED[@]}"; do SG_GLOBS+=(--globs "!$glob"); done
step "ast-grep: house rules" "$BIN/ast-grep" scan \
  --rule "$CFG/ast-grep.yml" --report-style short "${SG_GLOBS[@]}" "${SRC[@]}"

step "jscpd: no clones" "$BIN/jscpd" "${SRC[@]}" -c "$CFG/jscpd.json" \
  --threshold 0 --no-colors --no-tips

finish
