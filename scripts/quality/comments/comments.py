#!/usr/bin/env python3
"""A regra de comentários do CLAUDE.md da raiz: raros, curtos e sem histórico. `--help` lista os modos."""

from __future__ import annotations

import ast
import bisect
import fnmatch
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import tokenize
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
CONFIG = json.loads((HERE / "config.json").read_text(encoding="utf-8"))

MAX_LINES = CONFIG["max_lines"]
MAX_CHARS = CONFIG["max_chars"]

TS_EXT = (".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts")
JUSTFILE = "justfile"
HASH_EXT = (".sh", ".yml", ".yaml", ".toml")
IGNORE_FILES = (".gitignore", ".dockerignore")
NVM_NODE = ".nvm/versions/node/v26.*/bin/node"


class Toolchain(Exception):
    pass


def hash_file(name: str) -> bool:
    env_example = name.startswith(".env") and name.endswith(".example")
    return name in (JUSTFILE,) + IGNORE_FILES or name.startswith("Dockerfile") or env_example


def language(path: str) -> str | None:
    name = os.path.basename(path)
    if path.endswith(".d.ts"):
        return None
    if path.endswith(TS_EXT):
        return "ts"
    if path.endswith(".py"):
        return "py"
    if path.endswith(".sql"):
        return "sql"
    if path.endswith(".css"):
        return "css"
    if path.endswith(HASH_EXT) or hash_file(name):
        return "hash"
    return None


def excluded(path: str) -> bool:
    return any(fnmatch.fnmatch(path, glob) for glob in CONFIG["exclude"])


def tracked_files() -> list[str]:
    git = ["git", "ls-files", "--cached", "--others", "--exclude-standard"]
    out = subprocess.run(git, cwd=ROOT, capture_output=True, text=True, check=True)
    return [f for f in out.stdout.splitlines() if language(f) and not excluded(f) and (ROOT / f).is_file()]


def node_version(node: Path) -> tuple[int, ...]:
    return tuple(int(n) for n in re.findall(r"\d+", node.parent.parent.name))


def node_binary() -> str:
    nvm = sorted(Path.home().glob(NVM_NODE), key=node_version)
    found = str(nvm[-1]) if nvm else shutil.which("node")
    if not found:
        raise Toolchain("não achei o node: nem um Node 26 em ~/.nvm nem um node no PATH")
    return found


def ts_comments(files: list[str], strip: bool = False) -> dict[str, object]:
    if not files:
        return {}
    node = node_binary()
    args = [node, str(HERE / "extract.cjs")] + (["--strip"] if strip else [])
    try:
        out = subprocess.run(args, input="\n".join(files), cwd=ROOT, capture_output=True, text=True)
    except OSError as err:
        raise Toolchain(f"o node não rodou ({node}): {err}") from err
    if out.returncode != 0:
        detail = "\n".join([l for l in out.stderr.splitlines() if l.strip()][:6])
        raise Toolchain(f"o extract.cjs saiu com {out.returncode} ({node}):\n{detail}")
    result = {}
    for line in out.stdout.splitlines():
        record = json.loads(line)
        result[record["file"]] = record["code"] if strip else [tuple(c) for c in record["comments"]]
    missing = [f for f in files if f not in result]
    if missing:
        raise Toolchain(f"o extract.cjs não leu {len(missing)} arquivo(s), como {missing[0]} ({node})")
    return result


def line_starts(text: str) -> list[int]:
    starts = [0]
    for i, ch in enumerate(text):
        if ch == "\n":
            starts.append(i + 1)
    return starts


def py_comments(text: str) -> list[tuple[int, int]]:
    starts = line_starts(text)
    lines = text.split("\n")
    found = []
    for tok in tokenize.generate_tokens(io.StringIO(text).readline):
        if tok.type == tokenize.COMMENT and not (tok.start[0] == 1 and tok.string.startswith("#!")):
            s = starts[tok.start[0] - 1] + tok.start[1]
            found.append((s, s + len(tok.string)))

    def offset(lineno: int, col_bytes: int) -> int:
        return starts[lineno - 1] + len(lines[lineno - 1].encode()[:col_bytes].decode(errors="ignore"))

    for node in ast.walk(ast.parse(text)):
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and node.body:
            first = node.body[0]
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant) and isinstance(first.value.value, str):
                found.append((offset(first.lineno, first.col_offset), offset(first.end_lineno, first.end_col_offset)))
    return sorted(found)


DOLLAR = re.compile(r"\$([A-Za-z_][A-Za-z0-9_]*)?\$")


def sql_comments(text: str, bodies: bool = True, i: int = 0, n: int | None = None) -> list[tuple[int, int]]:
    """`--` e `/* */` fora de strings. Sem `bodies`, um corpo `$$` é código: o Postgres guarda o texto da função."""
    found, n = [], len(text) if n is None else n
    while i < n:
        ch = text[i]
        if ch in "'\"":
            j = i + 1
            while j < n and not (text[j] == ch and (j + 1 >= n or text[j + 1] != ch)):
                j += 2 if text[j] == ch else 1
            i = j + 1
        elif ch == "$" and (m := DOLLAR.match(text, i, n)):
            close = text.find(m.group(0), m.end(), n)
            stop = n if close < 0 else close
            if bodies:
                found += sql_comments(text, bodies, m.end(), stop)
            i = n if close < 0 else close + len(m.group(0))
        elif text.startswith("--", i, n):
            j = text.find("\n", i, n)
            j = n if j < 0 else j
            found.append((i, j))
            i = j
        elif text.startswith("/*", i, n):
            j = text.find("*/", i + 2, n)
            j = n if j < 0 else j + 2
            found.append((i, j))
            i = j
        else:
            i += 1
    return found


def css_comments(text: str) -> list[tuple[int, int]]:
    found, i, n = [], 0, len(text)
    while i < n:
        ch = text[i]
        if ch in "'\"":
            j = text.find(ch, i + 1)
            i = n if j < 0 else j + 1
        elif text.startswith("/*", i):
            j = text.find("*/", i + 2)
            j = n if j < 0 else j + 2
            found.append((i, j))
            i = j
        else:
            i += 1
    return found


HEREDOC = re.compile(r"<<-?\s*['\"]?([A-Za-z_][A-Za-z0-9_]*)['\"]?")
YAML_SCALAR = re.compile(r"^(\s*)(-\s+)?([\w.-]+):\s*[|>][-+0-9]*\s*(#.*)?$")


def trailing_hash(line: str) -> int:
    """O `#` que abre um comentário no fim da linha: depois de espaço, fora de aspas e de `${…}`. -1 se não há."""
    quote, depth, blank, i = None, 0, False, 0
    while i < len(line):
        ch = line[i]
        if quote:
            if ch == "\\" and quote == '"':
                i += 1
            elif ch == quote:
                quote = None
        elif ch == "\\":
            i += 1
        elif ch in "'\"":
            quote = ch
        elif line.startswith("${", i):
            depth += 1
            i += 1
        elif ch == "}" and depth:
            depth -= 1
        elif ch == "#" and blank and not depth:
            return i
        blank = not quote and ch in " \t"
        i += 1
    return -1


def hash_comments(path: str, text: str) -> list[tuple[int, int]]:
    """Os `#` fora de heredoc e de bloco de texto do YAML. O `#!` de uma receita do just é código."""
    yaml = path.endswith((".yml", ".yaml"))
    just = os.path.basename(path) == JUSTFILE
    # No .gitignore e no .dockerignore, um `#` no meio da linha é parte do padrão.
    trailing = os.path.basename(path) not in IGNORE_FILES
    found, pos, heredoc, scalar_indent = [], 0, None, None
    for number, line in enumerate(text.split("\n"), 1):
        stripped = line.strip()
        start = pos
        pos += len(line) + 1
        if heredoc:
            if stripped == heredoc:
                heredoc = None
            continue
        indent = len(line) - len(line.lstrip())
        if scalar_indent is not None:
            if stripped and indent <= scalar_indent:
                scalar_indent = None
            else:
                continue
        shebang = stripped.startswith("#!") and (number == 1 or just)
        if stripped.startswith("#") and not shebang:
            found.append((start + indent, start + len(line)))
            continue
        code = line
        if trailing and not shebang and (j := trailing_hash(line)) >= 0:
            found.append((start + j, start + len(line)))
            code = line[:j]
        if yaml and (m := YAML_SCALAR.match(code)) and m.group(3) != "run":
            scalar_indent = len(m.group(1)) + len(m.group(2) or "")
            continue
        if (m := HEREDOC.search(code)) and not yaml:
            heredoc = m.group(1)
    return found


DIRECTIVE = re.compile(
    r"^\s*(?:biome-ignore|oxlint-(?:disable|enable)|ast-grep-ignore|jscpd:ignore|>\s*statement-breakpoint|"
    r"eslint-(?:disable|enable|env)\b|@ts-(?:expect-error|ignore|nocheck|check)\b|prettier-ignore|"
    r"(?:c8|v8|istanbul) ignore\b|(?i:noqa)\b|type:\s*ignore\b|(?i:pragma):|(?:pyright|mypy|fmt|isort|ruff|pylint):|"
    r"-\*-|shellcheck\s+[a-z-]+=|(?i:syntax|escape)=|yaml-language-server\b|renovate:|<reference\b|"
    r"@vitest-environment\b|@jsx(?:ImportSource|Frag|Runtime)?\b|@type\b|@typedef\b|@license\b|@preserve\b|"
    r"[#@]__PURE__|@vite-ignore\b|webpack[A-Z]\w*:|language=|#region\b|#endregion\b|>>>|<<<|"
    r"(?i:sql|html|graphql|css|tsx?)\s*$)"
)
BLOCK_DIRECTIVE = re.compile(
    r"^\s*(?:(?:global|exported)\s+[\w$]+(?:\s*:\s*\w+)?(?:\s*,\s*[\w$]+(?:\s*:\s*\w+)?)*,?\s*$|eslint\s+[@\w/-]+\s*:)"
)
BLOCKISH = ("block", "jsdoc")
STACK_GAP = {"jsx": re.compile(r"[ \t]*\}[ \t]*\n[ \t]*\{[ \t]*")}
LINE_GAP = re.compile(r"[ \t]*\n[ \t]*")


def is_directive(kind: str, line: str) -> bool:
    return bool(DIRECTIVE.match(line) or (kind in BLOCKISH and BLOCK_DIRECTIVE.match(line)))


@dataclass
class Block:
    file: str
    lang: str
    start: int
    end: int
    line: int
    kind: str  # line | block | jsdoc | jsx | hash | sql | docstring
    trailing: bool
    raw: str
    directive: bool = False
    joinable: bool = False
    parts: list[str] = field(default_factory=list)
    body: list[str] = field(default_factory=list)


def kind_of(lang: str, raw: str, before: str, after: str) -> str:
    if lang == "py":
        return "hash" if raw.startswith("#") else "docstring"
    if lang == "hash":
        return "hash"
    if raw.startswith("--"):
        return "sql"
    if raw.startswith("//"):
        return "line"
    if before.endswith("{") and after.startswith("}"):
        return "jsx"
    return "jsdoc" if raw.startswith("/**") and not raw.startswith("/**/") else "block"


PREFIX = re.compile(r"^\s*(/\*\*?|\*(?!/)|//+|#+|--+|[rRbBuUfF]{0,2}(\"\"\"|'''|\"|'))\s?")
SUFFIX = re.compile(r"\s*(\*/|\"\"\"|'''|\"|')$")


def body_of(kind: str, raw: str) -> list[str]:
    lines = []
    for line in raw.split("\n"):
        line = PREFIX.sub("", line, count=1)
        if kind in ("block", "jsdoc", "jsx", "docstring"):
            line = SUFFIX.sub("", line)
            if kind != "docstring":
                line = re.sub(r"^\s*\*(?!/)\s?", "", line)
        lines.append(line.rstrip())
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    return lines


def same_stack(a: str, b: str) -> bool:
    return a == b or (a in BLOCKISH and b in BLOCKISH)


def blocks_of(path: str, text: str, spans: list[tuple[int, int]], lang: str) -> list[Block]:
    """Junta os comentários de uma linha empilhados num bloco. Uma diretiva fica sozinha: ela é isenta, os vizinhos não."""
    starts = line_starts(text)
    result: list[Block] = []
    for s, e in spans:
        ls = starts[bisect.bisect_right(starts, s) - 1]
        before = text[ls:s]
        le = text.find("\n", e)
        after = text[e : (len(text) if le < 0 else le)].strip()
        raw = text[s:e]
        kind = kind_of(lang, raw, before.strip(), after)
        trailing = bool(before.strip()) and kind != "jsx"
        if kind in ("line", "hash", "sql"):
            joinable = not trailing
        else:
            alone = before.strip() == ("{" if kind == "jsx" else "")
            joinable = kind in BLOCKISH + ("jsx",) and alone and "\n" not in raw
        first = body_of(kind, raw)[:1]
        directive = bool(first) and is_directive(kind, first[0])
        prev = result[-1] if result else None
        if (
            prev
            and joinable
            and prev.joinable
            and not directive
            and not prev.directive
            and same_stack(prev.kind, kind)
            and STACK_GAP.get(kind, LINE_GAP).fullmatch(text[prev.end : s])
        ):
            prev.end = e
            prev.raw = text[prev.start : e]
            prev.parts.append(raw)
            continue
        line = bisect.bisect_right(starts, s)
        result.append(Block(path, lang, s, e, line, kind, trailing, raw, directive, joinable, [raw]))
    for b in result:
        if b.kind in ("line", "hash", "sql", "docstring"):
            b.body = body_of(b.kind, b.raw)
        else:
            b.body = [l for part in b.parts for l in body_of(b.kind, part)]
    return result


def file_blocks(paths: list[str]) -> dict[str, tuple[str, list[Block]]]:
    ts = ts_comments([p for p in paths if language(p) == "ts"])
    out = {}
    for path in paths:
        lang = language(path)
        text = (ROOT / path).read_text(encoding="utf-8")
        if lang == "ts":
            spans = ts.get(path, [])
        elif lang == "py":
            try:
                spans = py_comments(text)
            except (SyntaxError, tokenize.TokenError):
                continue
        elif lang == "sql":
            spans = sql_comments(text)
        elif lang == "css":
            spans = css_comments(text)
        else:
            spans = hash_comments(path, text)
        out[path] = (text, blocks_of(path, text, spans, lang))
    return out


MONTH = r"(?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)"
DATE = re.compile(r"\b\d{1,2}/\d{1,2}/(?:19|20)\d\d\b|\b(?:19|20)\d\d-\d\d-\d\d\b")
HISTORY = re.compile(
    r"\b(no longer|was removed|were removed|has been removed|have been removed|is gone now|went away|"
    r"left the product|once was|used to be|we tried|was tried|were tried|tried before|"
    r"não existe mais|deixou de|saiu do produto|antes era|antes eram|já se tentou|"
    r"tentou-se|já foi tentad[oa]s?|já houve|post-?mortem|round[ -]?\d+|rodadas?)\b"
    rf"|\bsa(?:iu|íram) em (?:\d{{1,2}} de )?{MONTH}\b"
    r"|\bsa(?:iu|íram) em (?:\d{1,2}/\d{1,2}|(?:19|20)\d\d)\b",
    re.I,
)
SEPARATOR = re.compile(r"^[\s─━═\-=*#~_+·.]{5,}$|^[─━═\-=]{3,}\s.*\s[─━═\-=]{3,}$")
CODE = re.compile(
    r"^(const |let |var |import |export |return\b|await |if \(|for \(|while \(|function |def |class |"
    r"from \S+ import |[\w.$]+\([^)]*\);$|[\w.$\[\]]+ = .+;$|\}\s*$|\};?$)"
)
CAPS_WORD = re.compile(r"^[A-ZÀ-Ý][A-ZÀ-Ý0-9'’]*$")
ACRONYMS = set(CONFIG["acronyms"])
TODO = re.compile(r"\b(TODO|FIXME|XXX|HACK)\b\s*[:(]")
TODO_REF = re.compile(r"(#\d+|https?://|issues/|[A-Z]{2,}-\d+)")


@dataclass
class Violation:
    file: str
    line: int
    rule: str
    message: str


HINTS = {
    "max-lines": f"no máximo {MAX_LINES} linhas: fica só o que o código não diz",
    "max-chars": f"no máximo {MAX_CHARS} caracteres: fica só o que o código não diz",
    "no-history": "sem data nem histórico: o que mudou, quando e o que se tentou vão na mensagem de commit",
    "no-dead-code": "sem código comentado: o git guarda",
    "no-separator": "sem faixa separadora: a estrutura do arquivo é o próprio código",
    "no-caps-headline": "sem título em caixa-alta: escreva uma frase comum",
    "todo-ref": "um TODO leva a issue que ele espera (#123 ou um link)",
    "density": "comentário demais neste arquivo: apague o que repete o código",
}


def long_docstrings_ok(b: Block) -> bool:
    return b.kind == "docstring" and any(fnmatch.fnmatch(b.file, g) for g in CONFIG["long_docstrings"])


def caps_headline(text: str) -> bool:
    """As 3 primeiras palavras em caixa-alta, contando as de uma letra (O, A, É). Siglas e códigos (TS6189) não bastam."""
    words = re.findall(r"[^\s—–:,.()]+", text)[:3]
    prose = [w for w in words if len(w) > 1 and w not in ACRONYMS and not re.search(r"\d", w)]
    return len(words) == 3 and all(CAPS_WORD.match(w) for w in words) and bool(prose)


def check_block(b: Block) -> list[str]:
    body = b.body[1:] if b.body and is_directive(b.kind, b.body[0]) else list(b.body)
    while body and not body[0].strip():
        body.pop(0)
    while body and not body[-1].strip():
        body.pop()
    text = " ".join(l.strip() for l in body if l.strip())
    if not text:
        return []
    rules = []
    if all(SEPARATOR.match(l) for l in body if l.strip()) or SEPARATOR.match(body[0]):
        rules.append("no-separator")
    if b.kind not in ("jsdoc", "docstring") and all(CODE.match(l.strip()) for l in body if l.strip()):
        rules.append("no-dead-code")
    if len(body) > MAX_LINES and not long_docstrings_ok(b):
        rules.append("max-lines")
    if len(text) > MAX_CHARS and not long_docstrings_ok(b):
        rules.append("max-chars")
    if DATE.search(text) or HISTORY.search(text):
        rules.append("no-history")
    if caps_headline(text):
        rules.append("no-caps-headline")
    if TODO.search(text) and not TODO_REF.search(text):
        rules.append("todo-ref")
    return rules


def comment_lines(text: str, blocks: list[Block]) -> tuple[int, int]:
    lines = text.split("\n")
    nonblank = sum(1 for l in lines if l.strip())
    starts = line_starts(text)
    covered = set()
    for b in blocks:
        if b.trailing:
            continue
        first = bisect.bisect_right(starts, b.start)
        last = bisect.bisect_right(starts, max(b.start, b.end - 1))
        covered.update(range(first, last + 1))
    return sum(1 for i in covered if lines[i - 1].strip()), nonblank


def check(paths: list[str]) -> list[Violation]:
    found = []
    density = CONFIG["density"]
    for path, (text, blocks) in file_blocks(paths).items():
        for b in blocks:
            for rule in check_block(b):
                found.append(Violation(path, b.line, rule, HINTS[rule]))
        com, nonblank = comment_lines(text, blocks)
        if nonblank >= density["min_lines"] and com / nonblank > density["max_ratio"]:
            if not any(fnmatch.fnmatch(path, g) for g in density["exempt"]):
                pct = round(100 * com / nonblank)
                found.append(Violation(path, 1, "density", f"{pct}% das linhas são comentário; {HINTS['density']}"))
    return found


class _Docstrings(ast.NodeTransformer):
    def _clean(self, node):
        self.generic_visit(node)
        body = node.body
        if body and isinstance(body[0], ast.Expr) and isinstance(getattr(body[0], "value", None), ast.Constant):
            if isinstance(body[0].value.value, str):
                body = body[1:]
        body = [s for s in body if not (isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant) and s.value.value is Ellipsis)]
        node.body = [s for s in body if not isinstance(s, ast.Pass)] or [ast.Pass()]
        return node

    visit_Module = visit_ClassDef = visit_FunctionDef = visit_AsyncFunctionDef = _clean


def code_language(path: str) -> str | None:
    return "ts" if path.endswith(".d.ts") else language(path)


def stripped_code(path: str, text: str) -> str:
    """O código sem os comentários, linha a linha: o recuo e as quebras de linha contam."""
    lang = code_language(path)
    if lang == "py":
        return ast.dump(_Docstrings().visit(ast.parse(text)))
    if lang == "sql":
        spans = sql_comments(text, bodies=False)
    elif lang == "css":
        spans = css_comments(text)
    else:
        spans = hash_comments(path, text)
    out, last = [], 0
    for s, e in spans:
        out.append(text[last:s])
        last = e
    out.append(text[last:])
    lines = (l.rstrip() for l in " ".join(out).split("\n"))
    return "\n".join(l for l in lines if l)


def git_show(base: str, path: str) -> bytes:
    return subprocess.run(["git", "show", f"{base}:{path}"], cwd=ROOT, capture_output=True, check=True).stdout


GIT_STATUS = {"A": "arquivo novo", "D": "arquivo apagado", "R": "arquivo renomeado", "T": "o tipo do arquivo mudou"}


def changed_files(base: str) -> tuple[list[str], list[str]]:
    """Os modificados que dá para comparar e os problemas: só um comentário mudar não cria, apaga nem renomeia arquivo."""
    git = ["git", "diff", "--name-status", "-z", "-M", base]
    fields = subprocess.run(git, cwd=ROOT, capture_output=True, check=True).stdout.decode("utf-8").split("\0")
    paths, problems, i = [], [], 0
    while i < len(fields) - 1:
        status = fields[i]
        names = fields[i + 1 : i + (3 if status[:1] in "RC" else 2)]
        i += 1 + len(names)
        if status != "M":
            reason = GIT_STATUS.get(status[:1], f"status {status} no git")
            problems.append(f"{' -> '.join(names)}: {reason}")
        elif code_language(names[0]):
            paths.append(names[0])
        elif not names[0].endswith(".md"):
            problems.append(f"{names[0]}: o lint não conhece a linguagem e não separa o comentário do código")
    return paths, problems


def verify(base: str) -> int:
    paths, problems = changed_files(base)
    ts_paths = [p for p in paths if code_language(p) == "ts"]
    now = ts_comments(ts_paths, strip=True)
    then = {}
    if ts_paths:
        with tempfile.TemporaryDirectory() as tmp:
            old = {}
            for p in ts_paths:
                dest = Path(tmp) / p
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(git_show(base, p))
                old[str(dest)] = p
            then = {old[k]: v for k, v in ts_comments(list(old), strip=True).items()}
    bad = []
    for p in paths:
        if code_language(p) == "ts":
            same = now.get(p) == then.get(p)
        else:
            try:
                before = git_show(base, p).decode("utf-8")
                same = stripped_code(p, before) == stripped_code(p, (ROOT / p).read_text(encoding="utf-8"))
            except SyntaxError as err:
                same = False
                print(f"{p}: {err}", file=sys.stderr)
        if not same:
            bad.append(p)
    for p in bad:
        print(f"{p}: o código mudou, não só os comentários")
    for problem in problems:
        print(problem)
    print(
        f"verify-code-unchanged: {len(paths)} arquivos comparados, {len(bad)} com mudança de código, "
        f"{len(problems)} fora do que a limpeza de comentários pode mudar"
    )
    return 1 if bad or problems else 0


def report(found: list[Violation], stream) -> None:
    for v in found:
        print(f"{v.file}:{v.line}: [{v.rule}] {v.message}", file=stream)


def relative(paths: list[str]) -> list[str]:
    rel = [os.path.relpath(p, ROOT) if os.path.isabs(p) else os.path.normpath(p) for p in paths]
    return [p for p in rel if language(p) and not excluded(p) and (ROOT / p).is_file()]


def hook() -> int:
    try:
        payload = json.load(sys.stdin)
        path = payload.get("tool_input", {}).get("file_path", "")
    except (json.JSONDecodeError, AttributeError):
        return 0
    rel = os.path.relpath(path, ROOT) if os.path.isabs(path) else path
    if not path or rel.startswith("..") or not relative([rel]):
        return 0
    try:
        found = check([rel])
    except Toolchain as err:
        print(f"Regra de comentários: o lint não rodou, e {rel} ficou sem conferência: {err}", file=sys.stderr)
        return 2
    if found:
        print("Regra de comentários (CLAUDE.md da raiz, Comentários): corrija antes de seguir.", file=sys.stderr)
        report(found, sys.stderr)
        return 2
    return 0


USAGE = """uso: comments.py [ARQUIVO...]                   confere estes arquivos (sem argumento, os que o git não ignora)
     comments.py --hook                         PostToolUse do Claude Code: confere o arquivo editado, sai com 2
     comments.py --json [ARQUIVO...]            cada bloco de comentário, um objeto JSON por linha
     comments.py --verify-code-unchanged BASE   os arquivos mudados desde BASE diferem só nos comentários"""


def main(argv: list[str]) -> int:
    if argv[:1] in (["-h"], ["--help"]):
        print(USAGE)
        return 0
    if argv[:1] == ["--hook"]:
        return hook()
    missing = [p for p in argv if not p.startswith("-") and not (ROOT / p).is_file()]
    if missing and argv[:1] != ["--verify-code-unchanged"]:
        print(f"comments: não existe a partir da raiz do repositório: {', '.join(missing)}", file=sys.stderr)
        return 2
    try:
        if argv[:1] == ["--verify-code-unchanged"] and len(argv) == 2:
            return verify(argv[1])
        if argv[:1] == ["--json"]:
            for path, (text, blocks) in file_blocks(relative(argv[1:]) if argv[1:] else tracked_files()).items():
                for b in blocks:
                    record = dict(b.__dict__)
                    record["rules"] = check_block(b)
                    print(json.dumps(record, ensure_ascii=False))
            return 0
        if argv[:1] and argv[0].startswith("-"):
            print(USAGE, file=sys.stderr)
            return 2
        paths = relative(argv) if argv else tracked_files()
        found = check(paths)
    except Toolchain as err:
        print(f"comments: o lint não rodou: {err}", file=sys.stderr)
        return 2
    report(found, sys.stdout)
    print(f"comments: {len(paths)} arquivos conferidos, {len(found)} violações")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
