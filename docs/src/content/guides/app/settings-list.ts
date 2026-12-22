import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "switches",
      title: "Switches",
      description:
        "Without an icon, the text lines up with the edge. Name each control with `aria-label`: the row's text is not tied to it.",
    },
    {
      id: "confirm",
      title: "Confirm in the row",
      description:
        "The row can ask before it acts: swap the `description` and the buttons, and nothing else moves.",
    },
  ],
  api: [
    {
      component: "SettingsList",
      description: "A `ul` with a border and a line between the rows.",
      props: [],
    },
    {
      component: "SettingsRow",
      description:
        "A row. `children` is the control on the right, which drops below the text when both don't fit.",
      props: [
        {
          name: "label",
          type: "ReactNode",
          required: true,
          description: "The name of the setting.",
        },
        {
          name: "description",
          type: "ReactNode",
          description:
            "The current state or what the setting does, below the name.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description: "An 18px icon or logo before the text.",
        },
      ],
    },
  ],
  accessibility: [
    "The rows are a list, so screen readers say how many there are. Name the list with `aria-label` when no heading does.",
    'Give each control its own name, such as "Unlink Google", so that several rows still read clearly.',
    "The icon is hidden from screen readers: the label says the same.",
  ],
}
