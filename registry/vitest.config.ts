import { fileURLToPath } from "node:url"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const configDir = fileURLToPath(new URL("./.storybook", import.meta.url))
const shotsDir = fileURLToPath(new URL("./.story-shots", import.meta.url))

// Cada story vira um teste no Chromium, uma vez por tema: render, play e a11y.
const storybookProject = (theme: "light" | "dark") => ({
  plugins: [storybookTest({ configDir, initialGlobals: { theme } })],
  // As stories de hidratação importam o react-dom/server: pré-empacotado, o Vite não recarrega a página no meio da suíte.
  optimizeDeps: { include: ["react-dom/server"] },
  test: {
    name: `stories-${theme}`,
    browser: {
      enabled: true,
      // O fuso é o padrão do chat-format: as datas locais das stories dão a mesma hora no Mac e na CI em UTC.
      provider: playwright({
        contextOptions: { timezoneId: "America/Sao_Paulo" },
      }),
      headless: true,
      instances: [{ browser: "chromium" as const }],
      viewport: { width: 1024, height: 768 },
    },
    setupFiles: [
      "./.storybook/vitest.setup.ts",
      "./.storybook/vitest.shots.ts",
    ],
    // Na CI, uma story que falha roda mais uma vez e sai como flaky no relatório; aqui, falha de primeira.
    retry: process.env.CI ? 1 : 0,
    env: {
      STORY_SHOTS: process.env.STORY_SHOTS ?? "",
      STORY_SHOTS_DIR: shotsDir,
      STORY_THEME: theme,
    },
  },
})

export default defineConfig({
  test: {
    projects: [storybookProject("light"), storybookProject("dark")],
  },
})
