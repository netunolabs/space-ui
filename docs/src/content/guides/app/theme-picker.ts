import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "apply",
      title: "Apply and remember",
      description:
        "Set `data-theme` on `<html>` with the choice and save it. `system` follows the device by itself.",
    },
    {
      id: "translated",
      title: "Another language",
      description:
        "`labels` renames the options, and `aria-label` names the group.",
    },
  ],
  api: [
    {
      component: "ThemePicker",
      description:
        "A radio group with three options. Takes the props of `RadioGroup`.",
      props: [
        {
          name: "value",
          type: '"light" | "dark" | "system" | null',
          description:
            "The chosen theme. Pass it with `onValueChange` to control the picker.",
        },
        {
          name: "defaultValue",
          type: '"light" | "dark" | "system" | null',
          description: "The theme chosen at first, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when someone picks a theme. Apply it here: the picker changes nothing by itself.",
        },
        {
          name: "labels",
          type: "Record<Theme, string>",
          default: '{ light: "Light", dark: "Dark", system: "System" }',
          description: "The name of each option.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Fades the options and stops changes.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA radio group pattern: a single tab stop, and the arrow keys move and choose.",
    "Name the group with `aria-label` or with a `FieldLabel` inside a `Field`.",
    "The previews are hidden from screen readers. Each option is named by its text.",
    "The chosen option has a border in the emphasis color, and the keyboard focus adds a second ring outside it.",
  ],
}
