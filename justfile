# space-ui. `just` lists the commands.

# A non-interactive shell does not load nvm: use the highest v26 installed.
export PATH := `if command -v node >/dev/null 2>&1; then printf %s "$PATH"; else d=$(ls -d "$HOME"/.nvm/versions/node/v26.* 2>/dev/null | sort -V | tail -1); printf %s "${d:+$d/bin:}$PATH"; fi`

# Ports 6106 and 3106 (not the usual 6006/3006) so that they don't collide with
# another Storybook on the same machine.
storybook_port := env("SPACE_UI_STORYBOOK_PORT", "6106")
docs_port := env("SPACE_UI_DOCS_PORT", "3106")

_default:
    @just --justfile {{ source_file() }} --list --unsorted

# Installs the workspace dependencies (kit and docs, a single lockfile).
install:
    pnpm install --frozen-lockfile

# Storybook: the workshop, where every state of a component is reviewed.
[doc("Storybook, on :6106 (SPACE_UI_STORYBOOK_PORT to change it)")]
storybook: _deps
    pnpm -C registry storybook --port {{ storybook_port }} --exact-port --host 127.0.0.1 --no-open

# The documentation (Vite + React): installation, usage and a page per component.
[doc("Documentation, on :3106 (SPACE_UI_DOCS_PORT to change it)")]
docs: _deps
    pnpm -C docs dev --port {{ docs_port }} --strictPort --host 127.0.0.1

# Records the home page videos again, one per module. Needs ffmpeg and `just docs` running in another terminal.
[doc("Records the home page videos again: `just film [general|app|ai-chat|faces]` (ffmpeg, with `just docs` running)")]
[positional-arguments]
film *films: _deps
    bash docs/film/shoot.sh "http://127.0.0.1:{{ docs_port }}" "$@"

# Takes the pictures of the demos again, for the showcase. Needs `just docs` running in another terminal.
[doc("Takes the pictures of the demos again (with `just docs` running)")]
thumbs: _deps
    node docs/film/thumbs.mjs "http://127.0.0.1:{{ docs_port }}" docs/public/demos

# Storybook and documentation together. Ctrl+C stops both.
dev: _deps
    #!/usr/bin/env bash
    set -euo pipefail
    trap 'kill 0' EXIT
    pnpm -C registry storybook --port {{ storybook_port }} --exact-port --host 127.0.0.1 --no-open &
    pnpm -C docs dev --port {{ docs_port }} --strictPort --host 127.0.0.1 &
    wait

# The correctness gate: what has to pass before a merge.
check: _deps lint check-stories check-registry check-docs typecheck build
    @echo "[check] ok"

# Every story is a test in Chromium, in both themes: render, play and a11y. `just test-stories ai-chat/` filters.
[doc("The stories as Chromium tests (light and dark), with a11y")]
[positional-arguments]
test-stories *filters: _deps
    pnpm -C registry test-stories "$@"

# The quality gate of the kit and the docs: size, complexity, dead code, layers and the house rules.
quality: _deps
    bash scripts/quality/check.sh

[doc("The comment rule from CLAUDE.md, with the lint's tests: `just comments [files]`")]
[positional-arguments]
comments *files:
    python3 -B -m unittest -q scripts/quality/comments/test_comments.py
    python3 -B scripts/quality/comments/comments.py "$@"

# Lint and formatting (Biome), changes nothing. It is what CI runs.
lint: _deps
    pnpm exec biome ci .

# Fixes what Biome can fix by itself: formatting, imports, safe fixes.
format: _deps
    pnpm exec biome check --write .

# Typecheck of the kit and the docs.
typecheck: _deps
    pnpm -C registry typecheck
    pnpm -C docs typecheck

# Build of the docs (static SPA, in docs/dist) and of Storybook.
build: _deps
    pnpm -C docs build
    pnpm -C registry build-storybook

# Generates registry.json from registry/ and public/r with `shadcn build`. Run it after a change to the kit.
registry: _deps
    node scripts/registry/build.mjs

# registry.json and public/r match the code, and every import is in the contract.
check-registry: _deps
    node scripts/registry/build.mjs --check

# Every registry component has a page in the docs, and every page points to an item that exists.
check-docs: _deps
    node scripts/docs/check-content.mjs

# The next version and its notes, without creating a tag.
[doc("Computes the next version without creating a tag (needs GITHUB_TOKEN)")]
release-dry-run: _deps
    pnpm exec semantic-release --dry-run --no-ci

# Every component in registry/ui/, registry/ai-chat/, registry/app/ and registry/faces/ has a story.
[doc("Every component has a story")]
check-stories:
    #!/usr/bin/env bash
    set -euo pipefail
    failed=0
    for f in registry/ui/*.tsx registry/ai-chat/*.tsx registry/app/*.tsx registry/faces/*.tsx; do
      [ -e "$f" ] || continue
      # A companion (`owner.part.tsx`) ships in its owner's item, and the owner's story tests it.
      case "$(basename "$f")" in *.*.tsx) continue ;; esac
      story="${f%.tsx}.stories.tsx"
      if [ ! -f "$story" ]; then
        echo "FAIL: $f has no story ($(basename "$story"))"; failed=1
      fi
    done
    [ "$failed" = 0 ] && echo "[check-stories] every component has a story"
    exit "$failed"

# A moderate or worse vulnerability in the production dependencies.
audit:
    pnpm audit --prod --audit-level moderate

# The actionlint image, which already has shellcheck, by version and digest.
actionlint_image := "rhysd/actionlint:1.7.12@sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667"

# Files go by name, new ones included: in an empty folder, actionlint would
# pass without checking anything.
[doc("The workflows with actionlint and the .sh files with shellcheck, in Docker")]
ci-lint:
    docker run --rm -v "$PWD:/repo:ro" -w /repo {{ actionlint_image }} $(git ls-files --cached --others --exclude-standard '.github/workflows/*.yml')
    files=$(git ls-files --cached --others --exclude-standard '*.sh'); [ -z "$files" ] || docker run --rm -v "$PWD:/repo:ro" -w /repo --entrypoint shellcheck {{ actionlint_image }} -S warning $files

# The gitleaks image, by version and digest: a tag can be moved.
gitleaks_image := "zricethezav/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f"

[doc("Secrets in the commits, with gitleaks in Docker: `just secrets-scan [<base> <head>]`")]
secrets-scan base="" head="":
    #!/usr/bin/env bash
    set -euo pipefail
    base={{ quote(base) }}
    head={{ quote(head) }}
    here=$(git rev-parse --show-toplevel)
    # In a worktree, .git is a file that points to the main repository.
    common=$(git rev-parse --path-format=absolute --git-common-dir)
    if [[ -n "$base" ]]; then
      range=("--log-opts=$base..$head")
      expected=$(git rev-list --count "$base..$head")
    else
      range=()
      expected=$(git rev-list --count --all)
    fi
    if [[ "$expected" == 0 ]]; then
      echo "[secrets] no commits to scan"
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
    # If git fails in the container, gitleaks scans zero commits and exits with 0.
    plain=$(tr -d '\033' <"$log" | sed -E 's/\[[0-9;]*m//g')
    scanned=$(sed -nE 's/.* ([0-9]+) commits scanned.*/\1/p' <<<"$plain" | tail -n 1)
    if grep -q ' ERR ' <<<"$plain" || [[ "${scanned:-0}" == 0 ]]; then
      echo "[secrets] gitleaks did not scan the commits (expected: $expected)" >&2
      exit 1
    fi
    exit "$status"

# Installs only if node_modules is missing or older than the lockfile.
[private]
_deps:
    #!/usr/bin/env bash
    set -euo pipefail
    if [ ! -d node_modules ] || [ pnpm-lock.yaml -nt node_modules/.modules.yaml ]; then
      pnpm install --frozen-lockfile
    fi
