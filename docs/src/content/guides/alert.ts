import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "variants",
      title: "Variants",
      description:
        "`default` is a neutral note with no icon. The other four add their status tone and icon. The text stays in the foreground color, so it reads the same in all of them.",
    },
    {
      id: "with-action",
      title: "With an action",
      description:
        "Children stack under the title, so a small `Button` fits after the description. `icon` swaps the icon of the variant, and `icon={null}` removes it. The same `Alert` stays mounted when the state changes, so the new text is announced.",
    },
  ],
  api: [
    {
      component: "Alert",
      description:
        "The box. It places the icon beside the children, which stack in a column.",
      props: [
        {
          name: "variant",
          type: '"default" | "info" | "success" | "warning" | "danger"',
          default: '"default"',
          description: "The tone, and the icon that comes with it.",
          values: [
            {
              name: "default",
              description: "A neutral note, on the sunken surface.",
            },
            { name: "info", description: "A fact worth knowing." },
            { name: "success", description: "Something worked." },
            {
              name: "warning",
              description: "Something needs attention soon.",
            },
            {
              name: "danger",
              description: "Something failed. Announced right away.",
            },
          ],
        },
        {
          name: "icon",
          type: "ReactNode",
          default: "the icon of the variant",
          description:
            "An SVG icon, 16px and in the tone of the variant. `null` shows none.",
        },
        {
          name: "role",
          type: "string",
          default: '"status", or "alert" in danger',
          description:
            "How screen readers treat it. Pass your own for a message that is part of the page, such as `note`.",
        },
      ],
    },
    {
      component: "AlertTitle",
      description: "The title, in medium weight. Leave it out in a short note.",
      props: [],
    },
    {
      component: "AlertDescription",
      description: "The text. Links inside it are underlined.",
      props: [],
    },
  ],
  accessibility: [
    "It is a live region: `status` waits for a pause in what the screen reader is saying, and `alert`, used by `danger`, interrupts.",
    "Screen readers announce what changes in a live region, not what was there when the page loaded. Move focus to a message that must be heard on load.",
    "The icon is hidden from screen readers and the tone is only visual, so the text has to say what happened.",
  ],
}
