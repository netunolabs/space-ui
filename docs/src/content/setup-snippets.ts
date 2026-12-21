export const componentsJson = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "ui-sdk-space",
  "tsx": true,
  "rsc": false,
  "tailwind": {
    "config": "",
    "css": "src/index.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "tabler",
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks",
    "utils": "@/lib/utils"
  },
  "registries": {
    "@space-ui": "https://raw.githubusercontent.com/netunolabs/space-ui/v0.6.0/public/r/{name}.json"
  }
}`

export const tsconfigPaths = `{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}`

export const viteConfig = `import { fileURLToPath } from "node:url"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { spaceUi } from "./space-ui.vite.ts"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  plugins: [react(), tailwindcss(), spaceUi()],
})`

export const indexCss = `@layer ui-sdk;
@import "tailwindcss";
@import "./lib/space-ui.css";`

export const fontsCss = `@import "@fontsource-variable/geist";
@import "@fontsource-variable/geist-mono";

:root {
  --font-geist-sans: "Geist Variable";
  --font-geist-mono: "Geist Mono Variable";
}`

export const firstComponent = `import { Button } from "@/components/ui/button"

export function Toolbar() {
  return <Button>Publish post</Button>
}`

export const rootMounts = `import { ConfirmDialog } from "@/components/ui/alert-dialog"
import { Toaster } from "@/components/ui/toast"

export function App() {
  return (
    <>
      <Routes />
      <Toaster />
      <ConfirmDialog />
    </>
  )
}`

export const agentBridge = `import { createAgent } from "@ui-sdk/react/agent"

import { confirm } from "@/components/ui/alert-dialog"

export const agent = createAgent({
  allow: (step) =>
    step.confirm
      ? confirm({ title: "The agent wants to continue", description: step.confirm })
      : true,
})`
