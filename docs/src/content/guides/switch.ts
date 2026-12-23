import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "settings-list",
      title: "A list of settings",
      description:
        "A `FieldSet` with a `FieldLegend` groups related switches, one `Field` each. A `disabled` switch can't be focused or changed, so say why in its `FieldDescription`.",
    },
    {
      id: "confirm-before-off",
      title: "Confirm before turning off",
      description:
        "With `checked` in your state, a switch only changes when you set it. Here `onCheckedChange` asks first when it would turn off, and both answers return focus to the switch.",
    },
    {
      id: "in-a-form",
      title: "In a form",
      description:
        "With `name`, a checked switch submits its `value`, and an unchecked one submits nothing, like a native checkbox. A form reset returns each switch to `defaultChecked`.",
    },
  ],
  api: [
    {
      component: "Switch",
      description:
        "A button with the `switch` role, 32px wide, with the thumb inside. On, it is dark gray with a white thumb in light, and light gray with a black thumb in dark.",
      props: [
        {
          name: "checked",
          type: "boolean",
          description:
            "Whether it is on. Pass it with `onCheckedChange` to control the switch.",
        },
        {
          name: "defaultChecked",
          type: "boolean",
          default: "false",
          description:
            "Whether it starts on, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onCheckedChange",
          type: "(checked, details) => void",
          description:
            "Runs when someone or a form reset wants to change it. `details.cancel()` keeps it as it was, even when uncontrolled.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "It can't be focused or changed, and nothing is submitted.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description: "Keeps it focusable and submitted, but stops changes.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name it submits under in a form. Without it, nothing is submitted.",
        },
        {
          name: "value",
          type: "string",
          default: '"on"',
          description: "What it submits while on.",
        },
        {
          name: "required",
          type: "boolean",
          default: "false",
          description:
            "Blocks the form submit until it is on, such as to accept terms.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The id of the form it belongs to, when it sits outside that form.",
        },
        {
          name: "controller",
          type: "SwitchController",
          description:
            "From `createSwitchController()`, to toggle, read or focus it from code.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Replaces the thumb. Use a `SwitchThumb` with your own classes.",
        },
      ],
    },
    {
      component: "SwitchThumb",
      description:
        "The round thumb that slides to the end while it is on. `Switch` brings one.",
      props: [],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA switch pattern: a button with the `switch` role and `aria-checked`, backed by a hidden native checkbox for forms.",
    "Name it with a `FieldLabel` in the same `Field`, which also toggles it on click; the `FieldDescription` describes it. Without a visible label, give it an `aria-label`.",
    "Space toggles it. Enter submits its form and never toggles it.",
    "It shows a 3px focus ring with a 2px offset. A disabled switch leaves the tab order.",
  ],
}
