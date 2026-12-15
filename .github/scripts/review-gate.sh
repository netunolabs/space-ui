#!/usr/bin/env bash
# Libera o review de IA só para PR aberto, fora de draft, do próprio repositório e com todos
# os checks verdes. Escreve ok, pr, sha e base em $GITHUB_OUTPUT.
set -euo pipefail

: "${GH_REPO:?}" "${GITHUB_OUTPUT:?}"
SHA="${SHA:-}"
PR="${PR:-}"
FORCE="${FORCE:-false}"
DRY_RUN="${DRY_RUN:-false}"
HAS_KEY="${HAS_KEY:-false}"
RUN_URL="${RUN_URL:-}"
IGNORE="${IGNORE:-^(review|review / .+)$}"
PARTIAL_LABEL="${PARTIAL_LABEL:-review-parcial}"
# Uma marca pending mais velha que isto é de um run que morreu sem fechar o status.
STALE_SECONDS="${STALE_SECONDS:-5400}"

skip() {
  echo "sem review: $1"
  echo "ok=false" >>"$GITHUB_OUTPUT"
  exit 0
}

[[ "$HAS_KEY" == true ]] || skip "falta o secret REVIEW_ANTHROPIC_API_KEY"

if [[ -z "$PR" ]]; then
  [[ -n "$SHA" ]] || skip "o evento não diz o commit"
  PR=$(gh api "repos/$GH_REPO/commits/$SHA/pulls" |
    jq -r --arg sha "$SHA" '[.[] | select(.state == "open" and .head.sha == $sha)][0].number // empty')
  [[ -n "$PR" ]] || skip "nenhum PR aberto termina no commit $SHA"
fi

info=$(gh pr view "$PR" --json state,isDraft,isCrossRepository,headRefOid,baseRefName,labels)
read -r state draft fork head base partial < <(jq -r --arg label "$PARTIAL_LABEL" \
  '[.state, .isDraft, .isCrossRepository, .headRefOid, .baseRefName, any(.labels[]; .name == $label)] | @tsv' <<<"$info")

[[ "$state" == OPEN ]] || skip "o PR #$PR não está aberto"
[[ "$draft" == false ]] || skip "o PR #$PR é draft"
# Os gatilhos automáticos rodam na base, com o secret, mesmo para fork: só esta linha barra o fork.
[[ "$fork" == false || ("$FORCE" == true && -n "$SHA") ]] ||
  skip "o PR #$PR vem de um fork: rode à mão com o SHA do diff que você leu"
[[ -z "$SHA" || (${#SHA} -ge 7 && "$head" == "$SHA"*) ]] || skip "o commit $SHA não é o último do PR #$PR"

if [[ "$FORCE" != true ]]; then
  [[ "$partial" == false ]] || skip "o PR #$PR tem a label $PARTIAL_LABEL: rode à mão ou tire a label"
  claim=$(gh api "repos/$GH_REPO/commits/$head/statuses" | jq -r --arg run "$RUN_URL" --argjson stale "$STALE_SECONDS" '
    [.[] | select(.context == "review")][0] // empty
    | if .state == "pending" and ((.target_url == $run and $run != "") or (.updated_at | fromdateiso8601) < now - $stale)
      then "abandonado" else .state end')
  [[ "$claim" != pending && "$claim" != success ]] || skip "o commit $head já tem review ($claim)"
fi

err=$(mktemp)
trap 'rm -f "$err"' EXIT
if ! checks=$(gh pr checks "$PR" --json name,bucket 2>"$err"); then
  grep -q 'no checks reported' "$err" && skip "o PR #$PR ainda não tem checks"
  jq -e 'type == "array"' <<<"$checks" >/dev/null 2>&1 || {
    cat "$err" >&2
    exit 1
  }
fi
relevant=$(jq --arg ignore "$IGNORE" '[.[] | select(.name | test($ignore) | not)]' <<<"$checks")
jq -e 'length > 0' <<<"$relevant" >/dev/null || skip "o PR #$PR ainda não tem checks"

waiting=$(jq -r '[.[] | select(.bucket != "pass" and .bucket != "skipping") | "\(.name) (\(.bucket))"] | join(", ")' <<<"$relevant")
[[ -z "$waiting" ]] || skip "checks que não passaram: $waiting"

required=$(gh api "repos/$GH_REPO/rules/branches/$base" \
  --jq '.[] | select(.type == "required_status_checks") | .parameters.required_status_checks[].context')
while IFS= read -r context; do
  [[ -n "$context" ]] || continue
  jq -e --arg c "$context" 'any(.[]; .name == $c)' <<<"$relevant" >/dev/null ||
    skip "o check obrigatório $context ainda não apareceu"
done <<<"$required"

if [[ "$DRY_RUN" != true ]]; then
  args=(-X POST "repos/$GH_REPO/statuses/$head" -f state=pending -f context=review -f "description=O review de IA está rodando.")
  [[ -z "$RUN_URL" ]] || args+=(-f "target_url=$RUN_URL")
  gh api "${args[@]}" >/dev/null
fi

printf 'ok=true\npr=%s\nsha=%s\nbase=%s\n' "$PR" "$head" "$base" >>"$GITHUB_OUTPUT"
echo "review liberado: PR #$PR, commit $head"
