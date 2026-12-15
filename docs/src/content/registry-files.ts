// O scripts/docs/check-content.mjs importa este arquivo no Node: sem import, e só com tipos que o Node apaga.
type RegistryFile = { path: string; target?: string }

type RegistryItem = { name: string; files: RegistryFile[] }

const ALIASES: [string, string][] = [
  ["@ui/", "@/components/ui/"],
  ["@lib/", "@/lib/"],
]

const MODULE = /\.tsx?$/

export function moduleFile(item: RegistryItem): RegistryFile | undefined {
  return item.files.find(
    (file) =>
      MODULE.test(file.path) &&
      file.path.split("/").at(-1)?.replace(MODULE, "") === item.name,
  )
}

export function importPath(file: RegistryFile): string | undefined {
  const target = file.target?.replace(MODULE, "")
  const alias = ALIASES.find(([from]) => target?.startsWith(from))
  return target && alias ? alias[1] + target.slice(alias[0].length) : undefined
}

export function importStatement(names: string[], from: string): string {
  const line = `import { ${names.join(", ")} } from "${from}"`
  if (line.length <= 80) return line
  return `import {\n${names.map((name) => `  ${name},\n`).join("")}} from "${from}"`
}
