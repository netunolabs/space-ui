import a11y from "@storybook/addon-a11y"
import docs from "@storybook/addon-docs"
import { type Decorator, definePreview } from "@storybook/react-vite"

import "./tailwind.css"

type Theme = "light" | "dark"

// The theme goes in `data-theme` on <html>, as in an app: the tokens (`light-dark()`) switch on their own.
const withTheme: Decorator = (Story, context) => {
  document.documentElement.dataset.theme =
    (context.globals.theme as Theme) ?? "light"
  return <Story />
}

export default definePreview({
  addons: [docs(), a11y()],
  parameters: {
    layout: "centered",
    a11y: {
      test: "error",
    },
    backgrounds: {
      options: { page: { name: "Page", value: "var(--background)" } },
    },
  },
  globalTypes: {
    theme: {
      description: "Token theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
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
