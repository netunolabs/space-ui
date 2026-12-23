import { basename } from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

import { spaceUi } from "../registry/setup/space-ui.vite.ts"
import { llms } from "./llms.vite.ts"

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url))

const DEMO = "?demo"

// `import demo from "./x.tsx?demo"` brings the component and the code of the same file: the page can't pair one with the wrong other.
function demos(): Plugin {
  return {
    name: "space-ui-docs:demo",
    enforce: "pre",
    load(id) {
      if (!id.endsWith(DEMO)) return null
      const file = id.slice(0, -DEMO.length)
      return [
        `import Component from ${JSON.stringify(file)}`,
        `import code from ${JSON.stringify(`${file}?raw`)}`,
        `export default { Component, code, file: ${JSON.stringify(basename(file))} }`,
      ].join("\n")
    },
  }
}

export default defineConfig({
  plugins: [demos(), react(), tailwindcss(), spaceUi(), llms()],
  build: { license: { fileName: "third-party-licenses.md" } },
  // The kit's `@/` paths point to `registry/`, as in an app after `shadcn add`.
  resolve: {
    alias: [
      { find: /^~\//, replacement: `${path("src")}/` },
      {
        find: /^@\/components\/ui\/ai-chat\//,
        replacement: `${path("../registry/ai-chat")}/`,
      },
      {
        find: /^@\/components\/ui\/app\//,
        replacement: `${path("../registry/app")}/`,
      },
      {
        find: /^@\/components\/ui\/faces\//,
        replacement: `${path("../registry/faces")}/`,
      },
      {
        find: /^@\/components\/ui\//,
        replacement: `${path("../registry/ui")}/`,
      },
      { find: /^@\/lib\//, replacement: `${path("../registry/lib")}/` },
    ],
  },
})
