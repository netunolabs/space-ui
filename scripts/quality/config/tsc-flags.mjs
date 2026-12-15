#!/usr/bin/env node
// As flags num script, e não no tsconfig, para não chegarem ao `typecheck`.
// Conta só os códigos delas no código de cada pacote: o resto é do typecheck.
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..")
const PACKAGES = {
  registry: ["ui/", "ai-chat/", "lib/", "setup/"],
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
    return { error: `${pkg}: o typescript não está instalado (just install).` }
  }
  const run = spawnSync(
    process.execPath,
    [tsc, "--noEmit", "--pretty", "false", "-p", "tsconfig.json", ...FLAGS],
    { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  )
  if (run.error)
    return { error: `${pkg}: o tsc não rodou: ${run.error.message}` }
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
  // O tsc falhou sem diagnóstico reconhecível (tsconfig errado, queda): nunca é engolido.
  if (run.status !== 0 && diagnostics === 0) {
    return {
      error: `${pkg}: o tsc saiu ${run.status} sem diagnóstico:\n${output}`,
    }
  }
  // Erro fora das três flags: o `just typecheck` acusa, e aqui a contagem seria falsa.
  if (run.status !== 0 && own.length === 0) {
    return { error: `${pkg}: erro de tipo fora das flags; rode o typecheck.` }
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
    `tsc flags: ${pkg}: ${result.own.length} achado(s) (${result.diagnostics} diagnóstico(s) no programa).`,
  )
  if (result.own.length > 0) failed = true
}
if (failed) process.exit(1)
