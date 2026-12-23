import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "controlled",
      title: "Controlled",
      description:
        '`checked` and `onCheckedChange` keep the state in your app, here to turn a button on. The callback receives `true`, `false` or `"indeterminate"`, so compare with `true` when your state is a boolean.',
    },
    {
      id: "parent-checkbox",
      title: "Select all with a parent",
      description:
        "Inside a `CheckboxGroup`, a `Checkbox` with `parent` checks or clears every value in `allValues`, and turns indeterminate by itself while only some are checked. The group's `value` is the list of checked values.",
    },
    {
      id: "in-a-form",
      title: "In a form",
      description:
        "With a `name`, the group submits every checked `value` under it, and `required` blocks the submit until one is checked. A `FieldLegend` names the group, and Reset goes back to `defaultValue`.",
    },
    {
      id: "neutral",
      title: "Neutral, for the chat",
      description:
        '`variant="neutral"` fills a checked box with the foreground color instead of the emphasis color, for the cards and requests of the AI Chat, which stay in black and white. The question names the `CheckboxGroup` through `aria-labelledby`.',
    },
  ],
  api: [
    {
      component: "Checkbox",
      description:
        "A `button` with the `checkbox` role, 16px square, beside a hidden native checkbox that takes part in forms.",
      props: [
        {
          name: "variant",
          type: '"default" | "neutral"',
          default: '"default"',
          description: "The color of a checked or indeterminate box.",
          values: [
            {
              name: "default",
              description:
                "The emphasis color: dark gray in light, light gray in dark. Forms and settings.",
            },
            {
              name: "neutral",
              description:
                "The foreground color with a mark in the background color. Chat cards and requests.",
            },
          ],
        },
        {
          name: "checked",
          type: 'boolean | "indeterminate"',
          description:
            "Whether it is checked. Pass it with `onCheckedChange` to control it.",
        },
        {
          name: "defaultChecked",
          type: 'boolean | "indeterminate"',
          default: "false",
          description:
            "Whether it starts checked, when uncontrolled. A form reset goes back to it.",
        },
        {
          name: "onCheckedChange",
          type: "(checked, details) => void",
          description:
            "Runs when a press or a form reset wants to change it. `details.cancel()` stops the change.",
        },
        {
          name: "parent",
          type: "boolean",
          description:
            "Makes it the parent of its `CheckboxGroup`: it checks or clears the whole group and shows checked, unchecked or indeterminate from it. It submits nothing.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name it submits under. Without one, it submits nothing.",
        },
        {
          name: "value",
          type: "string",
          default: '"on"',
          description:
            "What it submits while checked, and its value in a `CheckboxGroup`.",
        },
        {
          name: "required",
          type: "boolean",
          description:
            "Blocks the form submit until it is checked. Indeterminate doesn't count.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Can't be focused or changed, and isn't submitted. A disabled `Field` or `FieldSet` around it does the same.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Stays focusable and submitted, but presses don't change it.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Replaces the mark. By default a `CheckboxIndicator` shows a check, or a minus while indeterminate.",
        },
      ],
    },
    {
      component: "CheckboxGroup",
      description:
        "Holds checkboxes that share one value, a list of strings. Renders a `div` with the `group` role, a column with 12px gaps. Name it with `aria-label` or a `FieldLegend`.",
      props: [
        {
          name: "value",
          type: "string[]",
          description:
            "The checked values. Pass it with `onValueChange` to control the group.",
        },
        {
          name: "defaultValue",
          type: "string[]",
          description:
            "The values checked at first, when uncontrolled. A form reset goes back to them.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description: "Runs when the checked values want to change.",
        },
        {
          name: "allValues",
          type: "string[]",
          description:
            "Every value the `parent` checkbox checks. Without it, the parent checks the checkboxes rendered in the group.",
        },
        {
          name: "name",
          type: "string",
          description: "Every checked value submits under this name.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Blocks the form submit until at least one is checked.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Disables every checkbox in the group and leaves them out of the form.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Makes every checkbox focusable and submitted, but not changeable.",
        },
      ],
    },
    {
      component: "CheckboxIndicator",
      description:
        "The mark inside the box. Use it as the `Checkbox` children to draw your own mark.",
      props: [
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "The mark. A function receives `checked` and `indeterminate`.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the mark in the page while unchecked, to animate it out.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA checkbox pattern: a `button` with the `checkbox` role and `aria-checked`, which is `mixed` while indeterminate.",
    "Give every checkbox a visible label: put it in a `Field` with a `FieldLabel`, as the examples do, and pressing the label toggles it. Without a visible label, pass `aria-label`.",
    "Space toggles it and Enter submits its form. A parent pressed while indeterminate checks the whole group.",
    "Name a `CheckboxGroup` with `aria-label`, or with the `FieldLegend` of the `FieldSet` around it.",
    "The check and minus icons are hidden from screen readers; the state comes from `aria-checked`.",
    "The focus ring is 3px wide with a 2px offset, on both variants.",
  ],
}
