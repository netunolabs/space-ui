// The version comes only from commits that changed what the app gets (public/r): a docs-only commit creates no tag.
import { execFileSync } from "node:child_process"
import * as analyzer from "@semantic-release/commit-analyzer"
import * as notes from "@semantic-release/release-notes-generator"

// Paths from the repository root. Ending in `/` means a folder.
export const LIBRARY_PATHS = ["public/r/"]

export function touchesLibrary(files) {
  return files.some((file) =>
    LIBRARY_PATHS.some((path) =>
      path.endsWith("/") ? file.startsWith(path) : file === path,
    ),
  )
}

function changedFiles(hash, cwd) {
  // `diff-tree` lists paths from the root, whatever the cwd.
  // `--root` includes the repository's first commit.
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
    "%d of %d commits touched the library",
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
