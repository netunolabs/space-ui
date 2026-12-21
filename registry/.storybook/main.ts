import { defineMain } from "@storybook/react-vite/node"
import tailwindcss from "@tailwindcss/vite"

import { spaceUi } from "../setup/space-ui.vite.ts"

/*
  The builder is VITE's, never Next's: the library doesn't depend on a
  framework, and `@storybook/nextjs` would bring Next into it.
*/
export default defineMain({
  framework: "@storybook/react-vite",
  stories: [
    "../ui/**/*.stories.@(ts|tsx)",
    "../ai-chat/**/*.stories.@(ts|tsx)",
    "../app/**/*.stories.@(ts|tsx)",
    "../faces/**/*.stories.@(ts|tsx)",
  ],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  core: { disableTelemetry: true },
  // Tailwind comes in through the Vite plugin and reads `.storybook/tailwind.css`.
  viteFinal: (config) => {
    // `spaceUi` is the same plugin that setup gives to apps.
    config.plugins = [...(config.plugins ?? []), tailwindcss(), spaceUi()]
    // The components' `@/lib/*` resolve through the tsconfig `paths`, as in the app.
    config.resolve = { ...config.resolve, tsconfigPaths: true }
    // The `"use client"` in ui-sdk means nothing outside Next, and the build
    // would warn once per file. Only this warning is silenced.
    const onwarn = config.build?.rolldownOptions?.onwarn
    config.build = {
      ...config.build,
      rolldownOptions: {
        ...config.build?.rolldownOptions,
        onwarn(warning, warn) {
          if (warning.code === "MODULE_LEVEL_DIRECTIVE") return
          if (onwarn) onwarn(warning, warn)
          else warn(warning)
        },
      },
    }
    return config
  },
  // Geist is the brand typeface. In a Next app it comes from `next/font`;
  // here, from Google Fonts, and it falls back to the system font when offline.
  previewHead: (head) => `
    ${head}
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap"
    />
  `,
})
