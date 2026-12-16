import { fileURLToPath } from "node:url"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const configDir = fileURLToPath(new URL("./.storybook", import.meta.url))
const shotsDir = fileURLToPath(new URL("./.story-shots", import.meta.url))

// Each story becomes a test in Chromium, once per theme: render, play and a11y.
const storybookProject = (theme: "light" | "dark") => ({
  plugins: [storybookTest({ configDir, initialGlobals: { theme } })],
  // The hydration stories import react-dom/server: prebundled, Vite doesn't reload the page in the middle of the suite.
  optimizeDeps: { include: ["react-dom/server"] },
  test: {
    name: `stories-${theme}`,
    browser: {
      enabled: true,
      // The time zone is the chat-format default: local dates in the stories give the same time on a Mac and on the UTC CI.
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
    // On CI, a failing story runs once more and is reported as flaky; here, it fails right away.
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
