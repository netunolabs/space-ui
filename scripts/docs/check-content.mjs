// Every registry component has a docs page with a guide, and every page points to an existing item and imports what it exports.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

import { moduleFile } from "../../docs/src/content/registry-files.ts"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))
const CONTENT = join(ROOT, "docs/src/content")
const CHAT = join(CONTENT, "ai-chat")
const APP = join(CONTENT, "app")
const FACES = join(CONTENT, "faces")
const DEMOS = join(ROOT, "docs/src/demos")
const SDK_DOCS = join(
  ROOT,
  "registry/node_modules/@ui-sdk/react/docs/components",
)

// Each kit but the general one keeps its guides and examples in its own folder: `toast` is a slug in two kits.
const KITS = {
  general: {
    guides: join(CONTENT, "guides"),
    showcases: join(DEMOS, "general"),
    examples: join(DEMOS, "examples"),
  },
  "ai-chat": {
    guides: join(CONTENT, "guides/ai-chat"),
    showcases: join(DEMOS, "ai-chat"),
    examples: join(DEMOS, "examples/ai-chat"),
  },
  app: {
    guides: join(CONTENT, "guides/app"),
    showcases: join(DEMOS, "app"),
    examples: join(DEMOS, "examples/app"),
  },
  faces: {
    guides: join(CONTENT, "guides/faces"),
    showcases: join(DEMOS, "faces"),
    examples: join(DEMOS, "examples/faces"),
  },
}

const problems = []
const missingGuides = []
const claims = new Map()

const rel = (path) => relative(ROOT, path)

// Node runs the TypeScript of the lists and guides without the docs aliases or `?demo`: they hold only data.
async function importData(file) {
  try {
    return await import(pathToFileURL(file))
  } catch (error) {
    console.error(
      `FAILED: ${rel(file)} doesn't load in Node (${error.message}). The docs lists and guides hold only data: the demo goes in docs/src/demos/.`,
    )
    process.exit(1)
  }
}

const load = async (file) => Object.values(await importData(file)).flat()

const tsFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter(
          (file) =>
            file.isFile() &&
            file.name.endsWith(".ts") &&
            !file.name.endsWith(".d.ts"),
        )
        .map((file) => file.name)
    : []

const tsxFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).filter((name) => name.endsWith(".tsx"))
    : []

const subdirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : []

function claim(name, where) {
  const first = claims.get(name)
  if (first)
    problems.push(`${name}: documented twice, in ${first} and in ${where}`)
  else claims.set(name, where)
}

function exportsOf(file) {
  const source = readFileSync(join(ROOT, file), "utf8")
  const names = new Set()
  for (const [, list] of source.matchAll(/export\s*(?:type\s*)?\{([^}]*)\}/g)) {
    for (const part of list.split(",")) {
      const name = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/)
        .at(-1)
      if (name) names.add(name)
    }
  }
  for (const [, name] of source.matchAll(
    /export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class|type|interface)\s+(\w+)/g,
  )) {
    names.add(name)
  }
  return names
}

const registry = JSON.parse(readFileSync(join(ROOT, "registry.json"), "utf8"))
const items = new Map(registry.items.map((item) => [item.name, item]))

const generalEntries = await load(join(CONTENT, "general-entries.ts"))
async function sectionEntries(dir, kit) {
  const entries = []
  for (const file of tsFiles(dir).filter((name) => name !== "index.ts")) {
    for (const entry of await load(join(dir, file))) {
      entries.push({ ...entry, where: `${kit}/${file} (${entry.slug})` })
    }
  }
  return entries
}

const chatEntries = await sectionEntries(CHAT, "ai-chat")
const appEntries = await sectionEntries(APP, "app")
const facesEntries = await sectionEntries(FACES, "faces")

// The page imports from the item's file by its name (the target becomes `@/components/ui/…`), the same one the docs show.
function checkImports(entry, item, where) {
  const file = moduleFile(item)?.path
  if (!file) {
    if (entry.imports.length > 0)
      problems.push(`${where}: ${item.name} has no file to import`)
    return
  }
  if (entry.imports.length === 0)
    problems.push(`${where}: imports is empty, the page would have no import`)
  const exported = exportsOf(file)
  for (const name of entry.imports) {
    if (!exported.has(name))
      problems.push(`${where}: ${file} doesn't export ${name}`)
  }
}

// Each registry page: the kit, the slug (the one in the URL) and the item it documents.
const pages = []

for (const entry of generalEntries) {
  const where = `general-entries.ts (${entry.slug})`
  const item = items.get(entry.slug)
  if (!item) {
    problems.push(`${where}: doesn't exist in registry.json`)
    continue
  }
  claim(entry.slug, where)
  checkImports(entry, item, where)
  pages.push({ kit: "general", slug: entry.slug, item, where })
}

// A sectioned kit lists entries before they ship: only the ones with a registry item get a page to check.
function sectionPages(kit, entries) {
  const slugs = new Set()
  for (const entry of entries) {
    if (slugs.has(entry.slug))
      problems.push(`${entry.where}: repeated slug in ${kit}`)
    slugs.add(entry.slug)
    if (entry.registry === undefined) continue
    const item = items.get(entry.registry)
    if (!item) {
      problems.push(
        `${entry.where}: registry "${entry.registry}" doesn't exist in registry.json`,
      )
      continue
    }
    claim(entry.registry, entry.where)
    checkImports(entry, item, entry.where)
    pages.push({ kit, slug: entry.slug, item, where: entry.where })
  }
  return slugs
}

const slugsOf = {
  general: new Set(generalEntries.map((entry) => entry.slug)),
  "ai-chat": sectionPages("ai-chat", chatEntries),
  app: sectionPages("app", appEntries),
  faces: sectionPages("faces", facesEntries),
}

// The demo code becomes the page's Usage or example: it imports the kit as an app does after `shadcn add`, no fixtures or docs paths.
const DEMO_SOURCES =
  /^(?:(?:react|cn|class-variance-authority|@tabler\/icons-react)$|@ui-sdk\/|@\/components\/ui\/|@\/lib\/)/

function importsOf(file) {
  const text = readFileSync(file, "utf8")
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  return source.statements
    .filter(ts.isImportDeclaration)
    .map((statement) => statement.moduleSpecifier.text)
}

function checkDemoImports(file) {
  for (const from of importsOf(file)) {
    if (!DEMO_SOURCES.test(from))
      problems.push(
        `${rel(file)}: imports "${from}"; a demo imports like an app (@/components/ui/<name>, @/components/ui/ai-chat/<name>, @/components/ui/app/<name>, @/components/ui/faces/<name>, react), in a single file`,
      )
  }
}

// A page's Showcase is `demos/<kit>/<slug>.tsx`: the file name links the demo to the page.
for (const [kit, dirs] of Object.entries(KITS)) {
  for (const file of tsxFiles(dirs.showcases)) {
    const slug = file.slice(0, -4)
    if (!slugsOf[kit].has(slug))
      problems.push(
        `${rel(join(dirs.showcases, file))}: "${slug}" is not the slug of any ${kit} page; the file name is the page slug`,
      )
    checkDemoImports(join(dirs.showcases, file))
  }
}

const wordIn = (text, word) =>
  new RegExp(
    `(?<![\\w$-])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w$-])`,
  ).test(text)

const sdkMention = (docs, word) =>
  docs.includes(`\`${word}\``) ||
  docs.includes(`\`${word}?\``) ||
  docs.includes(`"${word}"`)

// The code of the item, of its direct dependencies and the ui-sdk docs of each primitive they import.
function sourcesOf(item) {
  const deps = (item.registryDependencies ?? [])
    .map((dep) => items.get(dep.replace(/^@space-ui\//, "")))
    .filter(Boolean)
  const files = [item, ...deps].flatMap((owner) =>
    owner.files.map((file) => file.path),
  )
  const code = files.map((file) => readFileSync(join(ROOT, file), "utf8"))
  const primitives = new Set(
    code.flatMap((text) =>
      [...text.matchAll(/from "@ui-sdk\/react\/([\w-]+)"/g)].map(
        ([, name]) => name,
      ),
    ),
  )
  const docs = [...primitives]
    .map((name) => join(SDK_DOCS, `${name}.md`))
    .filter(existsSync)
    .map((file) => readFileSync(file, "utf8"))
  return { code: code.join("\n"), docs: docs.join("\n") }
}

const isText = (value) => typeof value === "string" && value.trim() !== ""
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/

function checkShape(guide, where) {
  for (const key of ["examples", "api", "accessibility"]) {
    if (!Array.isArray(guide[key])) {
      problems.push(
        `${where}: the ${key} list is missing (it can be empty, [])`,
      )
      return false
    }
  }
  for (const line of guide.accessibility) {
    if (!isText(line))
      problems.push(`${where}: accessibility only takes sentences (text)`)
  }
  return true
}

function checkExamples({ kit, slug }, guide, where) {
  const dir = join(KITS[kit].examples, slug)
  const ids = new Set()
  for (const example of guide.examples) {
    if (!KEBAB.test(example.id ?? "")) {
      problems.push(
        `${where}: the example "${example.id}" needs a kebab-case id, which is the file name`,
      )
      continue
    }
    if (ids.has(example.id))
      problems.push(`${where}: the example "${example.id}" appears twice`)
    ids.add(example.id)
    if (!isText(example.title) || !isText(example.description))
      problems.push(
        `${where}: the example "${example.id}" needs title and description`,
      )
    const file = join(dir, `${example.id}.tsx`)
    if (!existsSync(file))
      problems.push(
        `${where}: the example "${example.id}" has no file; create ${rel(file)}`,
      )
  }
  for (const file of tsxFiles(dir)) {
    const id = file.slice(0, -4)
    if (!ids.has(id))
      problems.push(
        `${rel(join(dir, file))}: is not in the examples of ${where}; add the example to the guide or delete the file`,
      )
    checkDemoImports(join(dir, file))
  }
}

function checkProps(component, sources, where) {
  const names = new Set()
  for (const prop of component.props) {
    const label = `${component.component}.${prop.name}`
    if (!isText(prop.name) || !isText(prop.type) || !isText(prop.description)) {
      problems.push(`${where}: ${label} needs name, type and description`)
      continue
    }
    if (names.has(prop.name)) problems.push(`${where}: ${label} appears twice`)
    names.add(prop.name)
    const found = (word) =>
      wordIn(sources.code, word) || sdkMention(sources.docs, word)
    if (!found(prop.name))
      problems.push(
        `${where}: the prop ${label} doesn't appear in the item's code, in its dependencies or in the ui-sdk docs it uses`,
      )
    for (const value of prop.values ?? []) {
      if (!found(value.name))
        problems.push(
          `${where}: the value "${value.name}" of ${label} doesn't appear in the item's code`,
        )
    }
  }
}

function checkApi({ item }, guide, where) {
  const files = item.files.map((file) => file.path)
  const exported = new Set(files.flatMap((file) => [...exportsOf(file)]))
  const sources = sourcesOf(item)
  const seen = new Set()
  for (const component of guide.api) {
    const name = component.component
    if (seen.has(name)) problems.push(`${where}: api repeats ${name}`)
    seen.add(name)
    // A token group is not an export: each variable is checked in the item's CSS, like a prop.
    if (component.kind !== "tokens" && !exported.has(name))
      problems.push(
        `${where}: api mentions ${name}, which the item ${item.name} doesn't export (${files.join(", ")})`,
      )
    if (!Array.isArray(component.props)) {
      problems.push(`${where}: ${name} needs props (it can be empty, [])`)
      continue
    }
    checkProps(component, sources, where)
  }
}

let guideCount = 0

for (const page of pages) {
  const dir = KITS[page.kit].guides
  const file = join(dir, `${page.slug}.ts`)
  if (!existsSync(file)) {
    missingGuides.push(`${page.where}: no guide; create ${rel(file)}`)
    continue
  }
  const where = rel(file)
  const { guide } = await importData(file)
  if (!guide) {
    problems.push(`${where}: doesn't export const guide: Guide`)
    continue
  }
  guideCount += 1
  if (!checkShape(guide, where)) continue
  checkExamples(page, guide, where)
  checkApi(page, guide, where)
}

// A guide or an examples folder without a page doesn't show up anywhere.
for (const [kit, dirs] of Object.entries(KITS)) {
  const documented = new Set(
    pages.filter((page) => page.kit === kit).map((page) => page.slug),
  )
  for (const file of tsFiles(dirs.guides)) {
    if (!documented.has(file.slice(0, -3)))
      problems.push(
        `${rel(join(dirs.guides, file))}: there is no registry page with this slug in ${kit}`,
      )
  }
  for (const slug of subdirs(dirs.examples)) {
    if (kit === "general" && Object.hasOwn(KITS, slug)) continue
    if (!documented.has(slug))
      problems.push(
        `${rel(join(dirs.examples, slug))}: there is no registry page with this slug in ${kit}`,
      )
  }
}

for (const item of registry.items) {
  if (item.type === "registry:ui" && !claims.has(item.name)) {
    problems.push(
      `${item.name}: is in the registry and has no page. Create the entry in docs/src/content/general-entries.ts or fill in the entry's registry in docs/src/content/ai-chat/, docs/src/content/app/ or docs/src/content/faces/`,
    )
  }
}

const { componentsJson } = await importData(join(CONTENT, "setup-snippets.ts"))
const registryUrl = JSON.parse(componentsJson).registries["@space-ui"]
if (!readFileSync(join(ROOT, "README.md"), "utf8").includes(registryUrl))
  problems.push(
    `README.md: the registry URL is not the one in docs/src/content/setup-snippets.ts (${registryUrl})`,
  )

const failures = [...problems, ...missingGuides]
if (failures.length > 0) {
  for (const problem of failures) console.error(`FAILED: ${problem}`)
  if (missingGuides.length > 0)
    console.error(
      `[check-docs] ${guideCount} guides checked and ${missingGuides.length} pages without a guide. The format is in docs/src/content/guides/dialog.ts (kit), guides/ai-chat/agent-message.ts (chat), guides/app/property-list.ts (app) and guides/faces/face-frame.ts (faces).`,
    )
  process.exit(1)
}
console.log(
  `[check-docs] ${claims.size} registry components with a page, ${guideCount} guides, ${chatEntries.length} AI Chat entries, ${appEntries.length} App entries, ${facesEntries.length} Faces entries`,
)
