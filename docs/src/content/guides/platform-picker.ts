import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "at-least-one",
      title: "At least one platform",
      description:
        "With `value` and `onValueChange` the selection lives in your app, so you decide which changes to keep. Here the change that would leave nothing selected is dropped, and the status line says why.",
    },
    {
      id: "in-a-form",
      title: "In a form",
      description:
        "With `name`, each selected platform goes in the form as a hidden input under that name. Read them with `FormData.getAll`.",
    },
    {
      id: "unavailable",
      title: "Unavailable platforms",
      description:
        "`disabled` on an item keeps it in view but stops it from being chosen, such as an account that isn't connected; say why next to the picker. `disabled` on `PlatformPicker` locks the whole group.",
    },
  ],
  api: [
    {
      component: "PlatformPicker",
      description:
        "A row of toggle chips that wraps, with the `listbox` role and many choices at once. Name it with `aria-label` or `aria-labelledby`.",
      props: [
        {
          name: "value",
          type: "string[]",
          description:
            "The selected values, to control it. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "string[]",
          default: "[]",
          description: "The values selected at first, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            '`details.reason` is `"item-press"` for a click, Space or Enter, and `"list-navigation"` for Shift+arrows or Ctrl+A. When uncontrolled, `details.cancel()` keeps the old selection.',
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Locks every item and fades the group.",
        },
        {
          name: "name",
          type: "string",
          description:
            "Renders one hidden input per selected value under this name, so a form submits them.",
        },
      ],
    },
    {
      component: "PlatformPickerItem",
      description:
        "One chip, with the `option` role. A Tabler icon inside gets 16px, and a check appears in front while it is selected.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "What the item adds to the selection.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Stops the item from being chosen. It gets `aria-disabled` and fades.",
        },
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "The icon and the name. A function gets `selected` and `disabled`.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA listbox pattern with many choices: `PlatformPicker` has the `listbox` role with `aria-multiselectable` and a horizontal `aria-orientation`, and each item is an `option` with `aria-selected`.",
    "The group is one tab stop. Left and Right arrows, Home and End move focus without changing the selection; Space or Enter toggles the focused item.",
    "Shift with an arrow moves focus and grows or shrinks the selected range from where it started. Ctrl+A or Cmd+A selects every item, or clears them when all are selected.",
    "A disabled item gets `aria-disabled` and still takes focus, so people can find it; a disabled picker sets `aria-disabled` on the group and on every item.",
    "Name the group with `aria-label` or `aria-labelledby`, and hide the brand icons with `aria-hidden`: the text of each chip is its name.",
  ],
}
