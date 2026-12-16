import { createRequire } from "node:module"
import type { Plugin } from "vite"

const require = createRequire(import.meta.url)

const KIT_DEPENDENCIES = [
  "@ui-sdk/core",
  "@tabler/icons-react",
  "class-variance-authority",
  "cn",
]

// Every ui-sdk entry, so Vite pre-bundles them at once; without it, it reloads the page in the middle of a screen.
function uiSdkEntries() {
  const { exports } = require("@ui-sdk/react/package.json") as {
    exports: Record<string, unknown>
  }
  const entries = Object.keys(exports)
    .filter((key) => key.startsWith("./") && !key.endsWith(".json"))
    .map((key) => `@ui-sdk/react/${key.slice(2)}`)
  return [...entries, ...KIT_DEPENDENCIES]
}

export function spaceUi(): Plugin {
  return {
    name: "space-ui",
    config: () => ({ optimizeDeps: { include: uiSdkEntries() } }),
  }
}
