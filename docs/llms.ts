import { readdirSync } from "node:fs"
import type { Plugin } from "vite"

import { generalEntries } from "./src/content/general-entries.ts"
import {
  componentsJson,
  fontsCss,
  indexCss,
  tsconfigPaths,
  viteConfig,
} from "./src/content/setup-snippets.ts"
import type { ChatEntry } from "./src/content/types.ts"

const FILE = "llms.txt"
const CHAT = new URL("./src/content/ai-chat/", import.meta.url)

const block = (language: string, code: string) =>
  `\`\`\`${language}\n${code}\n\`\`\``

const line = (name: string, description: string) =>
  `- \`@space-ui/${name}\`: ${description}`

// `index.ts` loads the demos through Vite, so Node can only read the lists next to it.
async function chatEntries(): Promise<ChatEntry[]> {
  const files = readdirSync(CHAT).filter((name) => name !== "index.ts")
  const lists = await Promise.all(
    files.map((name) => import(new URL(name, CHAT).href)),
  )
  return lists.flatMap((list) => Object.values(list).flat() as ChatEntry[])
}

async function llmsText() {
  const tag = componentsJson.match(/space-ui\/(v[^/]+)\//)?.[1]
  const raw = `https://raw.githubusercontent.com/netunolabs/space-ui/${tag}`
  const chat = (await chatEntries())
    .flatMap(({ registry, description }) =>
      registry ? [line(registry, description)] : [],
    )
    .sort()
  return `# space-ui

> UI components for the AI age: chat, agent work, approvals and the building blocks around them. React components delivered as a shadcn registry: the source is copied into the app, so you can edit it like any other file there.

The app needs Vite, React, TypeScript and Tailwind CSS v4, with the \`tailwindcss\` and \`@tailwindcss/vite\` packages installed.

## Set up an app

1. Add this to both \`tsconfig.json\` and \`tsconfig.app.json\`, without \`baseUrl\`:

${block("json", tsconfigPaths)}

2. Create \`components.json\`. If the app already has one, keep its aliases and set \`style\` and \`registries\`:

${block("json", componentsJson)}

3. Add the setup. It installs the dependencies and writes the tokens, a helper and a Vite plugin:

${block("bash", "npx shadcn@latest add @space-ui/setup")}

4. Register the plugin and the alias in \`vite.config.ts\`, and keep what the app already has there:

${block("ts", viteConfig)}

5. Start the stylesheet that \`main.tsx\` imports with these lines, in this order. In a new app, also delete the template's own styles, in \`src/index.css\` and \`src/App.css\`:

${block("css", indexCss)}

6. Install the fonts with \`npm install @fontsource-variable/geist @fontsource-variable/geist-mono\`, then add this after those lines:

${block("css", fontsCss)}

## Add and use components

- Install by name, always with the namespace: \`npx shadcn@latest add @space-ui/button @space-ui/composer\`.
- Read the installed file for its exports and props before you use it: \`src/components/ui/\` for the general components and \`src/components/ui/ai-chat/\` for the AI Chat.
- The demos show components in use: \`${raw}/docs/src/demos/general/<name>.tsx\` for a general component, and \`${raw}/docs/src/demos/products/ai-chat.tsx\` for a whole chat screen.
- For a chat screen, start with \`chat-screen\`, \`conversation-column\`, \`user-message\`, \`agent-message\`, \`composer\` and \`send-button\`. \`ChatScreen\` fills its parent, so give the parent a height, such as \`h-dvh\`.
- Style with the tokens in \`space-ui.css\` through Tailwind classes such as \`bg-background\`, \`text-muted-foreground\` and \`border-border\`. Don't hard-code colors.
- Set the theme with \`data-theme\` on \`<html>\`: \`light\` (default), \`dark\` or \`system\`.
- \`toast()\` needs \`<Toaster />\` and \`confirm()\` needs \`<ConfirmDialog />\`, each mounted once near the root.

## General components

${generalEntries.map((entry) => line(entry.slug, entry.description)).join("\n")}

## AI Chat components

${chat.join("\n")}
`
}

// The pages only exist after JavaScript runs: an agent that opens the site reads this file instead.
export function llms(): Plugin {
  return {
    name: "space-ui-docs:llms",
    configureServer(server) {
      server.middlewares.use(`/${FILE}`, async (_request, response) => {
        response.setHeader("Content-Type", "text/plain; charset=utf-8")
        response.end(await llmsText())
      })
    },
    async generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: FILE,
        source: await llmsText(),
      })
    },
  }
}
