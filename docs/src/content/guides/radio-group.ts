import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "option-rows",
      title: "Whole-row options",
      description:
        '`RadioOption` makes the whole row the radio, so a click anywhere on it checks it and its text becomes the accessible name. Keep that text short. A `disabled` option is skipped by the arrow keys, and `variant="neutral"` is the look of the chat\'s lists.',
    },
    {
      id: "controlled",
      title: "Controlled",
      description:
        "`value` and `onValueChange` keep the choice in your app, so code can change it too. `null` checks nothing.",
    },
    {
      id: "required-in-form",
      title: "Required in a form",
      description:
        "With `name`, the choice goes into the form data. `required` blocks the submit until something is checked: the `FieldError` shows and focus moves to the group. `indicator={false}` drops the circle, and the background marks the choice.",
    },
  ],
  api: [
    {
      component: "RadioGroup",
      description:
        "The group: holds the value and gives the radios a single tab stop. A `div` with the `radiogroup` role, laid out as a grid.",
      props: [
        {
          name: "value",
          type: "string | null",
          description:
            "The checked value. Pass it with `onValueChange` to control the group; `null` checks nothing.",
        },
        {
          name: "defaultValue",
          type: "string | null",
          description:
            "The value checked at first, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when someone or a form reset changes the value. `details.cancel()` keeps the old one.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the value submits under. Without it, the group submits nothing.",
        },
        {
          name: "required",
          type: "boolean",
          default: "false",
          description: "Blocks the form submit until a radio is checked.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Disables every radio: none can be focused or checked, and nothing is submitted.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description:
            "Keeps the radios focusable and the value submitted, but stops changes.",
        },
        {
          name: "loop",
          type: "boolean",
          default: "true",
          description:
            "Whether the arrow keys wrap from the last radio to the first.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The id of the form it belongs to, when it sits outside that form.",
        },
        {
          name: "controller",
          type: "RadioGroupController",
          description:
            "From `createRadioGroupController()` in `@ui-sdk/react/radio`: `getValue`, `setValue` and `focus` from anywhere.",
        },
      ],
    },
    {
      component: "Radio",
      description:
        "A 16px circle that is the control. Wrap it with its text in a `label`, so a click on the text checks it. When an option needs a description, give each `Radio` its own `Field` with a `FieldLabel` and a `FieldDescription`: the field becomes a row and the description lines up under the label.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description:
            "What the group's value becomes when this radio is checked.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Skips the radio: the arrow keys pass it and it can't be checked.",
        },
        {
          name: "variant",
          type: '"default" | "neutral"',
          default: '"default"',
          description: "The color of the checked circle:",
          values: [
            {
              name: "default",
              description:
                "The emphasis color, with a dot. For forms and settings.",
            },
            {
              name: "neutral",
              description:
                "The foreground color with a check, as in the chat's requests and cards.",
            },
          ],
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Replaces the dot or check inside the circle. Use a `RadioIndicator` so it shows only while checked.",
        },
      ],
    },
    {
      component: "RadioOption",
      description:
        "A whole row as the radio: the circle, then your content, with a background on hover and while checked. Takes the props of `Radio`.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description:
            "What the group's value becomes when this row is checked.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Skips the row and fades it.",
        },
        {
          name: "variant",
          type: '"default" | "neutral"',
          default: '"default"',
          description:
            "The color of the checked circle, as in `Radio`: the emphasis color, or the foreground with a check.",
        },
        {
          name: "indicator",
          type: "boolean",
          default: "true",
          description:
            "Shows the circle before the content. Without it, only the background marks the choice.",
        },
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "The row's content, which is also its accessible name. A function gets the state, with `checked`.",
        },
      ],
    },
    {
      component: "RadioIndicator",
      description:
        "Shows while its radio is checked. `Radio` brings one; use it when you pass your own children.",
      props: [
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps it in the page while unchecked, to style or animate both states.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA radio group pattern: the group has the `radiogroup` role and each radio is a button with the `radio` role, backed by a hidden native radio for forms.",
    "Name the group with a `FieldLabel` inside a `Field`, or with `aria-label`. A `Radio` takes its name from the `label` around it; a `RadioOption` from its content, and its circle is hidden from screen readers.",
    "The group is a single tab stop, on the checked radio or the first enabled one. The arrow keys move and check, skip disabled radios and wrap; Space checks the focused radio, and Enter submits the form.",
    "A read-only group moves focus with the arrow keys but checks nothing. A disabled group leaves the tab order.",
    "Every radio shows a 3px focus ring, and the check animation turns off with reduced motion.",
  ],
}
