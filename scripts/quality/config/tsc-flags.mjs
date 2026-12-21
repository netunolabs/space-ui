#!/usr/bin/env node
// The flags live here, not in the tsconfig, so `typecheck` stays without them.
// Only their codes count; the rest belongs to typecheck.
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..")
const PACKAGES = {
  registry: ["ui/", "ai-chat/", "app/", "faces/", "lib/", "setup/"],
  docs: ["src/"],
}

const FLAGS = [
  "--noUnusedLocals",
  "--noUnusedParameters",
  "--noImplicitReturns",
]

const CODES = new Set([
  "TS6133",
  "TS6138",
  "TS6192",
  "TS6196",
  "TS6198",
  "TS6199",
  "TS6205",
  "TS7030",
])

const NOT_OURS = /\.(d|stories)\.tsx?$/

function check(pkg) {
  const cwd = join(root, pkg)
  const tsc = join(cwd, "node_modules/typescript/bin/tsc")
  if (!existsSync(tsc)) {
    return { error: `${pkg}: typescript is not installed (just install).` }
  }
  const run = spawnSync(
    process.execPath,
    [tsc, "--noEmit", "--pretty", "false", "-p", "tsconfig.json", ...FLAGS],
    { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  )
  if (run.error)
    return { error: `${pkg}: tsc didn't run: ${run.error.message}` }
  const output = `${run.stdout ?? ""}${run.stderr ?? ""}`
  const own = []
  let diagnostics = 0
  for (const line of output.split("\n")) {
    const match = /^(\S.*)\(\d+,\d+\): error (TS\d+):/.exec(line)
    if (match === null) continue
    diagnostics++
    const [, file, code] = match
    const ours = PACKAGES[pkg].some((dir) => file.startsWith(dir))
    if (!ours || NOT_OURS.test(file) || !CODES.has(code)) {
      continue
    }
    own.push(`${pkg}/${line}`)
  }
  // tsc failed without a recognizable diagnostic (wrong tsconfig, crash): it is never swallowed.
  if (run.status !== 0 && diagnostics === 0) {
    return {
      error: `${pkg}: tsc exited with ${run.status} and no diagnostic:\n${output}`,
    }
  }
  // An error outside the three flags: `just typecheck` reports it, and here the count would be false.
  if (run.status !== 0 && own.length === 0) {
    return { error: `${pkg}: type error outside the flags; run typecheck.` }
  }
  return { own, diagnostics }
}

let failed = false
for (const pkg of Object.keys(PACKAGES)) {
  const result = check(pkg)
  if (result.error) {
    console.error(`tsc flags: ${result.error}`)
    failed = true
    continue
  }
  for (const line of result.own) console.error(line)
  console.log(
    `tsc flags: ${pkg}: ${result.own.length} finding(s) (${result.diagnostics} diagnostic(s) in the program).`,
  )
  if (result.own.length > 0) failed = true
}
if (failed) process.exit(1)
