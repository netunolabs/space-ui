import a11y from "@storybook/addon-a11y"
import docs from "@storybook/addon-docs"
import { type Decorator, definePreview } from "@storybook/react-vite"

import "./tailwind.css"

type Theme = "light" | "dark"

// O tema vai em `data-theme` no <html>, como num app: os tokens (`light-dark()`) trocam sozinhos.
const withTheme: Decorator = (Story, context) => {
  document.documentElement.dataset.theme =
    (context.globals.theme as Theme) ?? "light"
  return <Story />
}

export default definePreview({
  addons: [docs(), a11y()],
  parameters: {
    layout: "centered",
    a11y: { test: "error" },
    backgrounds: {
      options: { page: { name: "Página", value: "var(--background)" } },
    },
  },
  globalTypes: {
    theme: {
      description: "Tema dos tokens",
      toolbar: {
        title: "Tema",
        icon: "mirror",
        items: [
          { value: "light", title: "Claro" },
          { value: "dark", title: "Escuro" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
    backgrounds: { value: "page" },
  },
  decorators: [withTheme],
})
