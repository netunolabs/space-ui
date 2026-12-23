import { readFileSync } from "node:fs"
import type { Plugin } from "vite"

import { agentWork } from "./src/content/ai-chat/agent-work.ts"
import { composer } from "./src/content/ai-chat/composer.ts"
import { foundations } from "./src/content/ai-chat/foundations.ts"
import { layout } from "./src/content/ai-chat/layout.ts"
import { media } from "./src/content/ai-chat/media.ts"
import { messages } from "./src/content/ai-chat/messages.ts"
import { requests } from "./src/content/ai-chat/requests.ts"
import { states } from "./src/content/ai-chat/states.ts"
import { account } from "./src/content/app/account.ts"
import { inspect } from "./src/content/app/inspect.ts"
import { navigation } from "./src/content/app/navigation.ts"
import { settings } from "./src/content/app/settings.ts"
import { shell } from "./src/content/app/shell.ts"
import { building } from "./src/content/faces/building.ts"
import { faces } from "./src/content/faces/faces.ts"
import { patterns } from "./src/content/faces/patterns.ts"
import { generalEntries } from "./src/content/general-entries.ts"
import { generalSectionList } from "./src/content/general-sections.ts"
import { kitHref } from "./src/content/kit-paths.ts"
import {
  componentsJson,
  fontsCss,
  indexCss,
  rootMounts,
  tsconfigPaths,
  viteConfig,
} from "./src/content/setup-snippets.ts"

const FILE = "llms.txt"

const generalSections = generalSectionList.map(({ id, title }) => ({
  title,
  entries: generalEntries
    .filter((entry) => entry.section === id)
    .map((entry) => ({ ...entry, registry: entry.slug })),
}))

const chatSections = [
  { title: "Foundations", entries: foundations },
  { title: "Layout", entries: layout },
  { title: "Messages", entries: messages },
  { title: "Agent work", entries: agentWork },
  { title: "Media", entries: media },
  { title: "Requests", entries: requests },
  { title: "Composer", entries: composer },
  { title: "States", entries: states },
]

const appSections = [
  { title: "Shell", entries: shell },
  { title: "Navigation", entries: navigation },
  { title: "Account", entries: account },
  { title: "Settings", entries: settings },
  { title: "Inspect", entries: inspect },
]

const facesSections = [
  { title: "Base", entries: faces },
  { title: "Patterns", entries: patterns },
  { title: "Building", entries: building },
]

type Entry = { slug: string; name: string; description: string }

type SectionedEntry = Entry & { registry?: string }

type SectionedKit = {
  title: string
  path: string
  sections: { title: string; entries: SectionedEntry[] }[]
}

function registryNames(): Set<string> {
  const url = new URL("../registry.json", import.meta.url)
  const registry: { items: { name: string }[] } = JSON.parse(
    readFileSync(url, "utf8"),
  )
  return new Set(registry.items.map((item) => item.name))
}

const line = (entry: Entry, href: string, item: string) =>
  `- [${entry.name}](${href}): ${entry.description} Install: \`@space-ui/${item}\`.`

const FENCE = "```"

const fence = (lang: string, code: string) =>
  [`${FENCE}${lang}`, code, FENCE].join("\n")

function registryUrl(): string {
  const url = JSON.parse(componentsJson).registries?.["@space-ui"]
  if (typeof url !== "string") {
    throw new Error("llms.txt: componentsJson has no @space-ui registry")
  }
  return url
}

function componentLines(names: Set<string>): string[] {
  const kits: SectionedKit[] = [
    { title: "General", path: kitHref("general"), sections: generalSections },
    { title: "App", path: kitHref("app"), sections: appSections },
    { title: "AI Chat", path: kitHref("ai-chat"), sections: chatSections },
    { title: "Faces", path: kitHref("faces"), sections: facesSections },
  ]
  const sectioned = kits.flatMap((kit) =>
    kit.sections.flatMap((section) => {
      const ready = section.entries.flatMap((entry) =>
        entry.registry && names.has(entry.registry)
          ? [line(entry, `${kit.path}/${entry.slug}`, entry.registry)]
          : [],
      )
      return ready.length > 0
        ? ["", `## ${kit.title}: ${section.title}`, "", ...ready]
        : []
    }),
  )
  return ["## Components", ...sectioned]
}

export function llmsText(): string {
  return [
    "# SPACE UI",
    "",
    "> UI components for the AI age: chat, agent work, approvals and the building blocks around them. React components on the ui-sdk, delivered as a shadcn registry: `shadcn add @space-ui/<name>` copies the source code into the app, which then owns it.",
    "",
    "Each component page has a live demo, the usage code, examples, the API reference and the accessibility notes.",
    "",
    "## For AI agents",
    "",
    "If a person gave you this file, they want help building with SPACE UI. Work in their app, in this order:",
    "",
    "1. Check that the app uses React, Vite and Tailwind CSS v4. If it doesn't, say so before you change anything.",
    "2. Follow the setup below once. Skip the steps the app already has (look for `@space-ui` in `components.json`).",
    "3. Install only the components the task needs, with `npx shadcn@latest add @space-ui/<name>`. The CLI also installs what they depend on.",
    "4. Import them from `@/components/ui/<name>` and use only the props on the component's page: open its page before you write the code.",
    "5. The installed code belongs to the app: change it there when the task needs a different look or behavior.",
    "",
    "## Setup",
    "",
    "Point `@` to `src` in both `tsconfig.json`, where the shadcn CLI looks for it, and `tsconfig.app.json`:",
    "",
    fence("json", tsconfigPaths),
    "",
    "Add the registry to `components.json`:",
    "",
    fence(
      "json",
      JSON.stringify({ registries: { "@space-ui": registryUrl() } }, null, 2),
    ),
    "",
    "Add the setup, which writes the brand tokens and the Vite plugin and installs the exact ui-sdk versions:",
    "",
    fence("bash", "npx shadcn@latest add @space-ui/setup"),
    "",
    "Register the plugin and the `@` alias in `vite.config.ts`, and keep what the app already has there:",
    "",
    fence("ts", viteConfig),
    "",
    "Import the tokens after Tailwind in the app's CSS, with `@layer ui-sdk` first:",
    "",
    fence("css", indexCss),
    "",
    "Install the fonts with `npm install @fontsource-variable/geist @fontsource-variable/geist-mono` and load them after those lines:",
    "",
    fence("css", fontsCss),
    "",
    "Mount the toaster and the confirm dialog once near the root, after `npx shadcn@latest add @space-ui/alert-dialog @space-ui/toast`:",
    "",
    fence("tsx", rootMounts),
    "",
    "## Docs",
    "",
    "- [Introduction](/introduction): what SPACE UI is and how the kit is organized.",
    "- [Quick start](/quick-start): add SPACE UI to a Vite and React app and render the first component.",
    "- [Installation](/installation): the registry, the setup, the fonts, the themes and the agent bridge.",
    `- [General components](${kitHref("general")}): the kit for any app.`,
    `- [App components](${kitHref("app")}): the frame, the menus, the account and the inspector panels around the chat.`,
    `- [AI Chat components](${kitHref("ai-chat")}): the kit for conversations with AI agents.`,
    `- [Faces components](${kitHref("faces")}): a face for each AI agent, in eight patterns, saved as a recipe and drawn with its state.`,
    "- [Demos](/demo): full product screens built only with SPACE UI, each in its own tab.",
    "",
    ...componentLines(registryNames()),
    "",
  ].join("\n")
}

export function llms(): Plugin {
  return {
    name: "space-ui-docs:llms",
    configureServer(server) {
      server.middlewares.use(`/${FILE}`, (_request, response, next) => {
        try {
          const text = llmsText()
          response.setHeader("Content-Type", "text/plain; charset=utf-8")
          response.end(text)
        } catch (error) {
          next(error)
        }
      })
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: FILE, source: llmsText() })
    },
  }
}
