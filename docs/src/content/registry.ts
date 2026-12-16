import registry from "../../../registry.json"
import { importPath, importStatement, moduleFile } from "./registry-files"

// The "Ready" badge and the install command come from the generated registry.json: the docs never show a `shadcn add` that doesn't exist.
const items = new Map(registry.items.map((item) => [item.name, item]))

export const inRegistry = (name: string | undefined): name is string =>
  name !== undefined && items.has(name)

function moduleOf(name: string) {
  const item = items.get(name)
  return item && moduleFile(item)
}

export const fileNameOf = (name: string) =>
  moduleOf(name)?.path.split("/").at(-1)

export function importOf(name: string, names: string[]): string | undefined {
  const file = moduleOf(name)
  const from = file && importPath(file)
  return from && names.length > 0 ? importStatement(names, from) : undefined
}
