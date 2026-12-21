// Generates registry.json from registry/ and runs `shadcn build`. With --check, generates in a temporary folder and compares.
import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { basename, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))
const NAMESPACE = "@space-ui"

// Each folder becomes registry items; the chat, app and faces ones install in a subfolder of the app's `ui`.
const FOLDERS = [
  { dir: "registry/ui", target: "@ui/" },
  { dir: "registry/ai-chat", target: "@ui/ai-chat/", category: "ai-chat" },
  { dir: "registry/app", target: "@ui/app/", category: "app" },
  { dir: "registry/faces", target: "@ui/faces/", category: "faces" },
]

// What the app already has: the CLI doesn't declare React as a component dependency.
const PROVIDED = new Set(["react", "react-dom"])

const SETUP = {
  name: "setup",
  type: "registry:lib",
  title: "Setup",
  description:
    "The brand tokens, partClass and the Vite plugin, with the exact ui-sdk versions.",
  packages: [
    "@ui-sdk/core",
    "@ui-sdk/react",
    "@tabler/icons-react",
    "class-variance-authority",
    "cn",
  ],
  files: [
    {
      path: "registry/lib/part-class.ts",
      type: "registry:lib",
      target: "@lib/part-class.ts",
    },
    {
      path: "registry/setup/space-ui.css",
      type: "registry:file",
      target: "@lib/space-ui.css",
    },
    {
      path: "registry/setup/space-ui.vite.ts",
      type: "registry:file",
      target: "~/space-ui.vite.ts",
    },
  ],
}

const read = (path) => readFileSync(join(ROOT, path), "utf8")

function catalog() {
  const versions = {}
  let inside = false
  for (const line of read("pnpm-workspace.yaml").split("\n")) {
    if (/^\S/.test(line)) inside = line.startsWith("catalog:")
    const match = inside && line.match(/^\s+"?([^"#:\s]+)"?:\s*(\S+)/)
    if (match) versions[match[1]] = match[2]
  }
  return versions
}

function declaredPackages() {
  const { dependencies } = JSON.parse(read("registry/package.json"))
  return new Set(Object.keys(dependencies))
}

const packageName = (specifier) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/")

function importsOf(path) {
  const source = read(path)
  return [
    ...source.matchAll(/(?<![\w"'$.])(?:from|import)\s*["']([^"'\s]+)["']/g),
    ...source.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g),
  ].map((match) => match[1])
}

const title = (name) =>
  name
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ")

const itemName = (file) => file.replace(/\.tsx?$/, "")

const fileType = (file) =>
  file.endsWith(".tsx") ? "registry:ui" : "registry:lib"

function folderFiles(folder) {
  return readdirSync(join(ROOT, folder.dir))
    .filter((file) => /\.tsx?$/.test(file) && !file.includes(".stories."))
    .sort()
    .map((file) => ({ ...folder, file }))
}

function classify(specifier, folder) {
  const sibling = specifier.match(/^\.\/([\w.-]+)$/)?.[1]
  const ui = specifier.match(/^@\/components\/ui\/([\w-]+)$/)?.[1]
  const [, category, inCategory] =
    specifier.match(/^@\/components\/ui\/(ai-chat|app|faces)\/([\w-]+)$/) ?? []
  const lib = specifier.match(/^@\/lib\/([\w-]+)$/)?.[1]
  // `./owner.part` is a companion: depending on it is depending on the `owner` item.
  if (sibling)
    return { kind: "item", name: sibling.split(".")[0], dir: folder.dir }
  if (ui) return { kind: "item", name: ui, dir: "registry/ui" }
  if (category)
    return { kind: "item", name: inCategory, dir: `registry/${category}` }
  if (lib) return { kind: "lib", name: lib }
  if (/^[.#/~@]/.test(specifier) && !/^@[\w-]+\//.test(specifier))
    return { kind: "outside" }
  const pkg = packageName(specifier)
  return PROVIDED.has(pkg) ? { kind: "provided" } : { kind: "package", pkg }
}

function itemDependencies(own, folder, itemDirs, errors) {
  const dependencies = new Set()
  const registryDependencies = new Set([`${NAMESPACE}/setup`])
  const declared = declaredPackages()
  const setupLibs = new Set(
    SETUP.files
      .filter((file) => file.path.startsWith("registry/lib/"))
      .map((file) => basename(file.path).replace(/\.ts$/, "")),
  )
  for (const file of own) {
    const path = `${folder.dir}/${file}`
    for (const specifier of importsOf(path)) {
      const found = classify(specifier, folder)
      if (found.kind === "item") {
        if (own.some((f) => itemName(f) === found.name)) continue
        if (itemDirs.get(found.name) === found.dir)
          registryDependencies.add(`${NAMESPACE}/${found.name}`)
        else errors.push(`${path}: "${specifier}" is not a kit component`)
      } else if (found.kind === "lib" && !setupLibs.has(found.name)) {
        errors.push(`${path}: "${specifier}" is not in the setup`)
      } else if (found.kind === "outside") {
        errors.push(
          `${path}: "${specifier}" breaks the contract (@/lib, @/components/ui, @/components/ui/ai-chat, @/components/ui/app or ./sibling)`,
        )
      } else if (found.kind === "package") {
        if (!declared.has(found.pkg))
          errors.push(`${path}: "${found.pkg}" is not in registry/package.json`)
        dependencies.add(found.pkg)
      }
    }
  }
  return { dependencies, registryDependencies }
}

function uiItems(errors) {
  const all = FOLDERS.flatMap(folderFiles)
  const mains = all.filter(({ file }) => file.split(".").length === 2)
  const itemDirs = new Map()
  for (const { dir, file } of mains) {
    const name = itemName(file)
    if (itemDirs.has(name))
      errors.push(
        `${dir}/${file}: the name "${name}" already exists in ${itemDirs.get(name)}`,
      )
    itemDirs.set(name, dir)
  }

  return mains.map((main) => {
    const name = itemName(main.file)
    const own = all
      .filter(({ dir }) => dir === main.dir)
      .map(({ file }) => file)
      .filter((file) => file === main.file || file.startsWith(`${name}.`))
    const { dependencies, registryDependencies } = itemDependencies(
      own,
      main,
      itemDirs,
      errors,
    )
    return {
      name,
      type: fileType(main.file),
      title: title(name),
      ...(main.category ? { categories: [main.category] } : {}),
      dependencies: [...dependencies].sort(),
      registryDependencies: [...registryDependencies].sort(),
      files: own.map((file) => ({
        path: `${main.dir}/${file}`,
        type: fileType(file),
        target: `${main.target}${file}`,
      })),
    }
  })
}

function setupItem(errors) {
  const versions = catalog()
  const dependencies = SETUP.packages.map((pkg) => {
    if (!versions[pkg]) errors.push(`setup: "${pkg}" is not in the catalog`)
    return `${pkg}@${versions[pkg]}`
  })
  const { packages: _, ...item } = SETUP
  return { ...item, dependencies }
}

function generate() {
  const errors = []
  const items = [setupItem(errors), ...uiItems(errors)]
  for (const item of items)
    for (const file of item.files)
      if (!file.target) errors.push(`${file.path}: no target`)
  if (errors.length) {
    console.error(errors.join("\n"))
    process.exit(1)
  }
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "space-ui",
    homepage: "https://github.com/netunolabs/space-ui",
    items,
  }
}

function build(dir) {
  const registry = join(dir, "registry.json")
  writeFileSync(registry, `${JSON.stringify(generate(), null, 2)}\n`)
  execFileSync(
    join(ROOT, "node_modules/.bin/shadcn"),
    ["build", registry, "--output", join(dir, "public/r"), "--cwd", ROOT],
    { stdio: ["ignore", "ignore", "inherit"] },
  )
}

const listFiles = (dir) =>
  existsSync(dir) ? readdirSync(dir, { recursive: true }).sort() : []

function check() {
  const dir = mkdtempSync(join(tmpdir(), "space-ui-registry-"))
  try {
    build(dir)
    const stale = []
    for (const path of ["registry.json", "public/r"]) {
      const fresh = join(dir, path)
      const committed = join(ROOT, path)
      const pairs = path.endsWith(".json")
        ? [[fresh, committed]]
        : [...new Set([...listFiles(fresh), ...listFiles(committed)])].map(
            (file) => [join(fresh, file), join(committed, file)],
          )
      for (const [a, b] of pairs) {
        const same =
          existsSync(a) &&
          existsSync(b) &&
          readFileSync(a, "utf8") === readFileSync(b, "utf8")
        if (!same) stale.push(relative(ROOT, b))
      }
    }
    if (stale.length) {
      console.error(
        `The registry is out of date (run \`just registry\`):\n${stale.join("\n")}`,
      )
      process.exit(1)
    }
    console.log("[check-registry] registry.json and public/r are up to date")
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

if (process.argv.includes("--check")) check()
else {
  rmSync(join(ROOT, "public/r"), { recursive: true, force: true })
  build(ROOT)
  console.log("[registry] registry.json and public/r generated")
}
