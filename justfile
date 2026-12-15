# space-ui. `just` lista os comandos.

# Em shell não interativo o nvm não carrega: entra a maior v26 instalada.
export PATH := `if command -v node >/dev/null 2>&1; then printf %s "$PATH"; else d=$(ls -d "$HOME"/.nvm/versions/node/v26.* 2>/dev/null | sort -V | tail -1); printf %s "${d:+$d/bin:}$PATH"; fi`

# Portas 6106 e 3106 (e não as 6006/3006 de costume) para não colidir com outro
# Storybook na mesma máquina.
storybook_port := env("SPACE_UI_STORYBOOK_PORT", "6106")
docs_port := env("SPACE_UI_DOCS_PORT", "3106")

_default:
    @just --justfile {{ source_file() }} --list --unsorted

# Instala as dependências do workspace (biblioteca e doc, um lockfile só).
install:
    pnpm install --frozen-lockfile

# Storybook: a oficina, onde cada estado de um componente é revisado.
[doc("Storybook, em :6106 (SPACE_UI_STORYBOOK_PORT para trocar)")]
storybook: _deps
    pnpm -C registry storybook --port {{ storybook_port }} --exact-port --host 127.0.0.1 --no-open

# A documentação (Vite + React): instalação, uso e a página de cada componente.
[doc("Documentação, em :3106 (SPACE_UI_DOCS_PORT para trocar)")]
docs: _deps
    pnpm -C docs dev --port {{ docs_port }} --strictPort --host 127.0.0.1

# Regrava o vídeo da home a partir da demo. Precisa do macOS e do `just docs` no ar em outro terminal.
[doc("Regrava o vídeo da home (macOS, com o `just docs` no ar)")]
film: _deps
    bash docs/film/shoot.sh "http://127.0.0.1:{{ docs_port }}/film/index.html"

# Storybook e documentação juntos. Ctrl+C derruba os dois.
dev: _deps
    #!/usr/bin/env bash
    set -euo pipefail
    trap 'kill 0' EXIT
    pnpm -C registry storybook --port {{ storybook_port }} --exact-port --host 127.0.0.1 --no-open &
    pnpm -C docs dev --port {{ docs_port }} --strictPort --host 127.0.0.1 &
    wait

# O portão de correção: o que precisa passar antes de um merge.
check: _deps lint check-stories check-registry check-docs typecheck build
    @echo "[check] ok"

# Cada story vira um teste no Chromium, nos dois temas: render, play e a11y. `just test-stories ai-chat/` filtra.
[doc("As stories como testes no Chromium (claro e escuro), com a11y")]
[positional-arguments]
test-stories *filters: _deps
    pnpm -C registry test-stories "$@"

# O portão de qualidade do kit e da doc: tamanho, complexidade, código morto, camadas e as regras da casa.
quality: _deps
    bash scripts/quality/check.sh

[doc("A regra de comentários do CLAUDE.md, com os testes do lint: `just comments [arquivos]`")]
[positional-arguments]
comments *files:
    python3 -B -m unittest -q scripts/quality/comments/test_comments.py
    python3 -B scripts/quality/comments/comments.py "$@"

# Lint e formatação (Biome), sem alterar nada. É o que a CI roda.
lint: _deps
    pnpm exec biome ci .

# Corrige o que o Biome sabe corrigir sozinho: formatação, imports, fixes seguros.
format: _deps
    pnpm exec biome check --write .

# Typecheck do kit e da doc.
typecheck: _deps
    pnpm -C registry typecheck
    pnpm -C docs typecheck

# Build da doc (SPA estática, em docs/dist) e do Storybook.
build: _deps
    pnpm -C docs build
    pnpm -C registry build-storybook

# Gera o registry.json a partir de registry/ e o public/r com o `shadcn build`. Rode depois de mexer no kit.
registry: _deps
    node scripts/registry/build.mjs

# O registry.json e o public/r batem com o código, e todo import está no contrato.
check-registry: _deps
    node scripts/registry/build.mjs --check

# Todo componente do registry tem página na doc, e toda página aponta para um item que existe.
check-docs: _deps
    node scripts/docs/check-content.mjs

# A próxima versão e as notas, sem criar tag.
[doc("Calcula a próxima versão sem criar tag (precisa de GITHUB_TOKEN)")]
release-dry-run: _deps
    pnpm exec semantic-release --dry-run --no-ci

# Todo componente em registry/ui/ e registry/ai-chat/ tem story.
[doc("Todo componente tem story")]
check-stories:
    #!/usr/bin/env bash
    set -euo pipefail
    falhou=0
    for f in registry/ui/*.tsx registry/ai-chat/*.tsx; do
      [ -e "$f" ] || continue
      # Um companheiro (`dono.parte.tsx`) entra no item do dono e é testado pela story dele.
      case "$(basename "$f")" in *.*.tsx) continue ;; esac
      historia="${f%.tsx}.stories.tsx"
      if [ ! -f "$historia" ]; then
        echo "FALHA: $f não tem story ($(basename "$historia"))"; falhou=1
      fi
    done
    [ "$falhou" = 0 ] && echo "[check-stories] todo componente tem story"
    exit "$falhou"

# Vulnerabilidade moderada ou pior nas dependências de produção.
audit:
    pnpm audit --prod --audit-level moderate

# A imagem do actionlint, que já traz o shellcheck, pela versão e pelo digest.
actionlint_image := "rhysd/actionlint:1.7.12@sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667"

# Os arquivos vão pelo nome, inclusive os novos: numa pasta vazia, o actionlint
# passaria sem conferir nada.
[doc("Os workflows pelo actionlint e os .sh pelo shellcheck, no Docker")]
ci-lint:
    docker run --rm -v "$PWD:/repo:ro" -w /repo {{ actionlint_image }} $(git ls-files --cached --others --exclude-standard '.github/workflows/*.yml')
    files=$(git ls-files --cached --others --exclude-standard '*.sh'); [ -z "$files" ] || docker run --rm -v "$PWD:/repo:ro" -w /repo --entrypoint shellcheck {{ actionlint_image }} -S warning $files

# A imagem do gitleaks, pela versão e pelo digest: uma tag pode ser movida.
gitleaks_image := "zricethezav/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f"

[doc("Segredos nos commits, pelo gitleaks no Docker: `just secrets-scan [<base> <head>]`")]
secrets-scan base="" head="":
    #!/usr/bin/env bash
    set -euo pipefail
    base={{ quote(base) }}
    head={{ quote(head) }}
    here=$(git rev-parse --show-toplevel)
    # Num worktree, o .git é um arquivo que aponta para o repositório principal.
    common=$(git rev-parse --path-format=absolute --git-common-dir)
    if [[ -n "$base" ]]; then
      range=("--log-opts=$base..$head")
      expected=$(git rev-list --count "$base..$head")
    else
      range=()
      expected=$(git rev-list --count --all)
    fi
    if [[ "$expected" == 0 ]]; then
      echo "[secrets] nenhum commit para varrer"
      exit 0
    fi
    log=$(mktemp)
    trap 'rm -f "$log"' EXIT
    set +e
    docker run --rm \
      -v "${here}:${here}:ro" -v "${common}:${common}:ro" -w "${here}" \
      -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0='*' \
      {{ gitleaks_image }} git --redact --verbose --no-banner --config "${here}/.gitleaks.toml" \
      ${range[@]+"${range[@]}"} "${here}" 2>&1 | tee "$log"
    status=${PIPESTATUS[0]}
    set -e
    # Se o git falha no container, o gitleaks varre zero commits e sai com 0.
    plain=$(tr -d '\033' <"$log" | sed -E 's/\[[0-9;]*m//g')
    scanned=$(sed -nE 's/.* ([0-9]+) commits scanned.*/\1/p' <<<"$plain" | tail -n 1)
    if grep -q ' ERR ' <<<"$plain" || [[ "${scanned:-0}" == 0 ]]; then
      echo "[secrets] o gitleaks não varreu os commits (esperados: $expected)" >&2
      exit 1
    fi
    exit "$status"

# Instala só se o node_modules estiver faltando ou mais velho que o lockfile.
[private]
_deps:
    #!/usr/bin/env bash
    set -euo pipefail
    if [ ! -d node_modules ] || [ pnpm-lock.yaml -nt node_modules/.modules.yaml ]; then
      pnpm install --frozen-lockfile
    fi
