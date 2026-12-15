// A versão sai só dos commits que mudaram o que o app recebe (public/r): um commit só da doc não gera tag.
import { execFileSync } from "node:child_process"
import * as analyzer from "@semantic-release/commit-analyzer"
import * as notes from "@semantic-release/release-notes-generator"

// Caminhos a partir da raiz do repositório. Terminado em `/` é pasta.
export const LIBRARY_PATHS = ["public/r/"]

export function touchesLibrary(files) {
  return files.some((file) =>
    LIBRARY_PATHS.some((path) =>
      path.endsWith("/") ? file.startsWith(path) : file === path,
    ),
  )
}

function changedFiles(hash, cwd) {
  // `diff-tree` lista os caminhos a partir da raiz, qualquer que seja o cwd.
  // `--root` inclui o primeiro commit do repositório.
  return execFileSync(
    "git",
    ["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", hash],
    { cwd, encoding: "utf8" },
  )
    .split("\n")
    .filter(Boolean)
}

function onlyLibrary(context) {
  const commits = context.commits.filter((commit) =>
    touchesLibrary(changedFiles(commit.hash, context.cwd)),
  )
  context.logger.log(
    "%d de %d commits mexeram na biblioteca",
    commits.length,
    context.commits.length,
  )
  return { ...context, commits }
}

export async function analyzeCommits(pluginConfig, context) {
  return analyzer.analyzeCommits(pluginConfig, onlyLibrary(context))
}

export async function generateNotes(pluginConfig, context) {
  return notes.generateNotes(pluginConfig, onlyLibrary(context))
}
