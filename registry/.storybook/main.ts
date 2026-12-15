import { defineMain } from "@storybook/react-vite/node"
import tailwindcss from "@tailwindcss/vite"

import { spaceUi } from "../setup/space-ui.vite.ts"

/*
  O builder é o de VITE, nunca o de Next: a biblioteca não depende de
  framework, e o `@storybook/nextjs` traria o Next para dentro dela.
*/
export default defineMain({
  framework: "@storybook/react-vite",
  stories: [
    "../ui/**/*.stories.@(ts|tsx)",
    "../ai-chat/**/*.stories.@(ts|tsx)",
  ],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  core: { disableTelemetry: true },
  // O Tailwind entra pelo plugin do Vite e lê `.storybook/tailwind.css`.
  viteFinal: (config) => {
    // O `spaceUi` é o mesmo plugin que o setup entrega aos apps.
    config.plugins = [...(config.plugins ?? []), tailwindcss(), spaceUi()]
    // Os `@/lib/*` dos componentes resolvem pelos `paths` do tsconfig, como no app.
    config.resolve = { ...config.resolve, tsconfigPaths: true }
    // O `"use client"` do ui-sdk não significa nada fora do Next, e o build
    // avisaria uma vez por arquivo. Só esse aviso é silenciado.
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
  // A Geist é a tipografia da marca. Num app Next ela chega por `next/font`;
  // aqui, pelo Google Fonts, e degrada para a fonte do sistema sem rede.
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
