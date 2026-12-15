#!/usr/bin/env bash
# O portão de qualidade do kit e da doc.

# shellcheck source=scripts/quality/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

cd "$QUALITY_ROOT" || exit 2

BIN="$QUALITY_ROOT/node_modules/.bin"
CFG="$QUALITY_ROOT/scripts/quality/config"
SRC=(registry/ui registry/ai-chat registry/lib registry/setup docs/src)

# As stories são o banco de testes visual, como os testes da plataforma: ficam fora do portão.
IGNORED=('**/*.d.ts' '**/*.stories.tsx')

preflight() {
  local failed=0 dir count
  if [ ! -d "$QUALITY_ROOT/node_modules/typescript" ] || [ ! -x "$BIN/oxlint" ]; then
    echo "as dependências não estão instaladas (just install)."
    failed=1
  fi
  for dir in "${SRC[@]}"; do
    count="$(find "$QUALITY_ROOT/$dir" -type f \( -name '*.ts' -o -name '*.tsx' \) 2>/dev/null | wc -l | tr -d ' ')"
    if [ "$count" -lt 1 ]; then
      echo "$dir: nenhum arquivo TypeScript; o portão não checaria nada."
      failed=1
    else
      echo "$dir: $count arquivos TypeScript."
    fi
  done
  return "$failed"
}

in_dir() {
  local dir="$1"
  shift
  (cd "$dir" && "$@")
}

step "preflight: dependências e código" preflight

# Da pasta da config, senão o Biome acha também o biome.json da raiz.
step "biome: complexidade 15, params 4, React" in_dir "$CFG" "$BIN/biome" lint \
  --config-path=biome.gate.jsonc --diagnostic-level=error --max-diagnostics=none \
  --reporter=summary "${SRC[@]/#/$QUALITY_ROOT/}"

OXLINT_IGNORE=()
for glob in "${IGNORED[@]}"; do OXLINT_IGNORE+=(--ignore-pattern "$glob"); done
step "oxlint: arquivo 400, função 100, aninhamento" "$BIN/oxlint" -c "$CFG/oxlint.size.jsonc" \
  "${OXLINT_IGNORE[@]}" "${SRC[@]}"

step "oxlint: regras com tipos" env "OXLINT_TSGOLINT_PATH=$BIN/tsgolint" \
  "$BIN/oxlint" -c "$CFG/oxlint.types.jsonc" --type-aware "${OXLINT_IGNORE[@]}" "${SRC[@]}"

step "tsc: sem uso, retorno implícito" node "$CFG/tsc-flags.mjs"

step "knip: arquivos, exports, dependências" "$BIN/knip" \
  --config "$CFG/knip.jsonc" --no-progress --no-config-hints

step "depcruise: órfãos, ciclos e camadas" "$BIN/depcruise" "${SRC[@]}" \
  --config "$CFG/depcruise.cjs" --output-type err

SG_GLOBS=()
for glob in "${IGNORED[@]}"; do SG_GLOBS+=(--globs "!$glob"); done
step "ast-grep: regras da casa" "$BIN/ast-grep" scan \
  --rule "$CFG/ast-grep.yml" --report-style short "${SG_GLOBS[@]}" "${SRC[@]}"

step "jscpd: nenhum clone" "$BIN/jscpd" "${SRC[@]}" -c "$CFG/jscpd.json" \
  --threshold 0 --no-colors --no-tips

finish
