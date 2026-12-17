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

const onPrimary = '[class~="bg-primary"], [class~="data-selected:bg-primary"]'

export default definePreview({
  addons: [docs(), a11y()],
  parameters: {
    layout: "centered",
    a11y: {
      test: "error",
      // White on Aurora (3.5:1) is a brand choice below AA: axe skips text on the primary fill.
      config: {
        rules: [
          {
            id: "color-contrast",
            selector: `*:not(${onPrimary}):not(:is(${onPrimary}) *)`,
          },
        ],
      },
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
