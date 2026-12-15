// Todo componente do registry tem uma página na doc, com guia, e toda página aponta para um item que existe e importa o que ele exporta.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

import { moduleFile } from "../../docs/src/content/registry-files.ts"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))
const CONTENT = join(ROOT, "docs/src/content")
const CHAT = join(CONTENT, "ai-chat")
const DEMOS = join(ROOT, "docs/src/demos")
const SDK_DOCS = join(
  ROOT,
  "registry/node_modules/@ui-sdk/react/docs/components",
)

// O guia e os exemplos do chat ficam numa pasta própria: `toast` é slug nos dois kits.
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
}

const problems = []
const missingGuides = []
const claims = new Map()

const rel = (path) => relative(ROOT, path)

// O Node roda o TypeScript das listas e dos guias sem os aliases nem o `?demo` da doc: eles só têm dados.
async function importData(file) {
  try {
    return await import(pathToFileURL(file))
  } catch (error) {
    console.error(
      `FALHA: ${rel(file)} não carrega no Node (${error.message}). As listas e os guias da doc só têm dados: o demo vai em docs/src/demos/.`,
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
    problems.push(`${name}: documentado duas vezes, em ${first} e em ${where}`)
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
const chatEntries = []
for (const file of tsFiles(CHAT).filter((name) => name !== "index.ts")) {
  for (const entry of await load(join(CHAT, file))) {
    chatEntries.push({ ...entry, where: `ai-chat/${file} (${entry.slug})` })
  }
}

// A página importa do arquivo do item com o nome dele (o target vira `@/components/ui/…`), o mesmo que a doc mostra.
function checkImports(entry, item, where) {
  const file = moduleFile(item)?.path
  if (!file) {
    if (entry.imports.length > 0)
      problems.push(`${where}: ${item.name} não tem arquivo para importar`)
    return
  }
  if (entry.imports.length === 0)
    problems.push(`${where}: imports vazio, a página ficaria sem o import`)
  const exported = exportsOf(file)
  for (const name of entry.imports) {
    if (!exported.has(name))
      problems.push(`${where}: ${file} não exporta ${name}`)
  }
}

// Cada página do registry: o kit, o slug (o da URL) e o item que ela documenta.
const pages = []

for (const entry of generalEntries) {
  const where = `general-entries.ts (${entry.slug})`
  const item = items.get(entry.slug)
  if (!item) {
    problems.push(`${where}: não existe no registry.json`)
    continue
  }
  claim(entry.slug, where)
  checkImports(entry, item, where)
  pages.push({ kit: "general", slug: entry.slug, item, where })
}

const chatSlugs = new Set()
for (const entry of chatEntries) {
  if (chatSlugs.has(entry.slug))
    problems.push(`${entry.where}: slug repetido no AI Chat`)
  chatSlugs.add(entry.slug)
  if (entry.registry === undefined) continue
  const item = items.get(entry.registry)
  if (!item) {
    problems.push(
      `${entry.where}: registry "${entry.registry}" não existe no registry.json`,
    )
    continue
  }
  claim(entry.registry, entry.where)
  checkImports(entry, item, entry.where)
  pages.push({ kit: "ai-chat", slug: entry.slug, item, where: entry.where })
}

const slugsOf = {
  general: new Set(generalEntries.map((entry) => entry.slug)),
  "ai-chat": chatSlugs,
}

// O código do demo vira o Usage ou o exemplo da página: ele importa o kit como um app depois do `shadcn add`, sem fixture nem caminho da doc.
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
        `${rel(file)}: importa "${from}"; um demo importa como um app (@/components/ui/ai-chat/<nome>, @/components/ui/<nome>, react), num arquivo só`,
      )
  }
}

// O Showcase de uma página é `demos/<kit>/<slug>.tsx`: o nome do arquivo liga o demo à página.
for (const [kit, dirs] of Object.entries(KITS)) {
  for (const file of tsxFiles(dirs.showcases)) {
    const slug = file.slice(0, -4)
    if (!slugsOf[kit].has(slug))
      problems.push(
        `${rel(join(dirs.showcases, file))}: "${slug}" não é slug de nenhuma página de ${kit}; o nome do arquivo é o slug da página`,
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

// O código do item, das dependências diretas dele e a doc do ui-sdk de cada primitivo que eles importam.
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
      problems.push(`${where}: falta a lista ${key} (pode ser vazia, [])`)
      return false
    }
  }
  for (const line of guide.accessibility) {
    if (!isText(line))
      problems.push(`${where}: accessibility só tem frases (texto)`)
  }
  return true
}

function checkExamples({ kit, slug }, guide, where) {
  const dir = join(KITS[kit].examples, slug)
  const ids = new Set()
  for (const example of guide.examples) {
    if (!KEBAB.test(example.id ?? "")) {
      problems.push(
        `${where}: o exemplo "${example.id}" precisa de um id em kebab-case, que é o nome do arquivo`,
      )
      continue
    }
    if (ids.has(example.id))
      problems.push(`${where}: o exemplo "${example.id}" aparece duas vezes`)
    ids.add(example.id)
    if (!isText(example.title) || !isText(example.description))
      problems.push(
        `${where}: o exemplo "${example.id}" precisa de title e description`,
      )
    const file = join(dir, `${example.id}.tsx`)
    if (!existsSync(file))
      problems.push(
        `${where}: o exemplo "${example.id}" não tem arquivo; crie ${rel(file)}`,
      )
  }
  for (const file of tsxFiles(dir)) {
    const id = file.slice(0, -4)
    if (!ids.has(id))
      problems.push(
        `${rel(join(dir, file))}: não está nos examples de ${where}; registre o exemplo no guia ou apague o arquivo`,
      )
    checkDemoImports(join(dir, file))
  }
}

function checkProps(component, sources, where) {
  const names = new Set()
  for (const prop of component.props) {
    const label = `${component.component}.${prop.name}`
    if (!isText(prop.name) || !isText(prop.type) || !isText(prop.description)) {
      problems.push(`${where}: ${label} precisa de name, type e description`)
      continue
    }
    if (names.has(prop.name))
      problems.push(`${where}: ${label} aparece duas vezes`)
    names.add(prop.name)
    const found = (word) =>
      wordIn(sources.code, word) || sdkMention(sources.docs, word)
    if (!found(prop.name))
      problems.push(
        `${where}: a prop ${label} não aparece no código do item, das dependências dele nem na doc do ui-sdk que ele usa`,
      )
    for (const value of prop.values ?? []) {
      if (!found(value.name))
        problems.push(
          `${where}: o valor "${value.name}" de ${label} não aparece no código do item`,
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
    if (seen.has(name)) problems.push(`${where}: api repete ${name}`)
    seen.add(name)
    // Um grupo de tokens não é export: cada variável é conferida no CSS do item, como uma prop.
    if (component.kind !== "tokens" && !exported.has(name))
      problems.push(
        `${where}: api cita ${name}, que o item ${item.name} não exporta (${files.join(", ")})`,
      )
    if (!Array.isArray(component.props)) {
      problems.push(`${where}: ${name} precisa de props (pode ser vazia, [])`)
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
    missingGuides.push(`${page.where}: sem guia; crie ${rel(file)}`)
    continue
  }
  const where = rel(file)
  const { guide } = await importData(file)
  if (!guide) {
    problems.push(`${where}: não exporta const guide: Guide`)
    continue
  }
  guideCount += 1
  if (!checkShape(guide, where)) continue
  checkExamples(page, guide, where)
  checkApi(page, guide, where)
}

// Um guia ou uma pasta de exemplos sem página não aparece em lugar nenhum.
for (const [kit, dirs] of Object.entries(KITS)) {
  const documented = new Set(
    pages.filter((page) => page.kit === kit).map((page) => page.slug),
  )
  for (const file of tsFiles(dirs.guides)) {
    if (!documented.has(file.slice(0, -3)))
      problems.push(
        `${rel(join(dirs.guides, file))}: não há página do registry com esse slug em ${kit}`,
      )
  }
  for (const slug of subdirs(dirs.examples)) {
    if (kit === "general" && slug === "ai-chat") continue
    if (!documented.has(slug))
      problems.push(
        `${rel(join(dirs.examples, slug))}: não há página do registry com esse slug em ${kit}`,
      )
  }
}

for (const item of registry.items) {
  if (item.type === "registry:ui" && !claims.has(item.name)) {
    problems.push(
      `${item.name}: está no registry e não tem página. Crie a entrada em docs/src/content/general-entries.ts ou preencha o registry da entrada em docs/src/content/ai-chat/`,
    )
  }
}

const failures = [...problems, ...missingGuides]
if (failures.length > 0) {
  for (const problem of failures) console.error(`FALHA: ${problem}`)
  if (missingGuides.length > 0)
    console.error(
      `[check-docs] ${guideCount} guias conferidos e ${missingGuides.length} páginas sem guia. O formato está em docs/src/content/guides/dialog.ts (kit) e guides/ai-chat/agent-message.ts (chat).`,
    )
  process.exit(1)
}
console.log(
  `[check-docs] ${claims.size} componentes do registry com página, ${guideCount} guias, ${chatEntries.length} entradas de AI Chat`,
)
