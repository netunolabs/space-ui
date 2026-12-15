import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "compact",
      title: "Compact, in a card header",
      description:
        '`size="compact"` drops the track: 28px tall, 13px text, and the chosen item on the active-state background. It fits the header of a card or a chat panel.',
    },
    {
      id: "icon-only",
      title: "Icon-only items",
      description:
        "Icons go in as children and get `size-4` (`size-3.5` in `compact`), unless they set their own `size-*`. An item with no text needs an `aria-label`, which is what screen readers announce.",
    },
    {
      id: "own-indicator",
      title: "Your own indicator",
      description:
        "`SegmentedControl` renders its indicator for you. Pass the children as a function to render `SegmentedControlIndicator` yourself, here with `followHover`: it slides to the item under the pointer, skips the disabled one and returns to the chosen item when the pointer leaves.",
    },
  ],
  api: [
    {
      component: "SegmentedControl",
      description:
        "The control: a `div` with the `radiogroup` role that holds the value and slides the indicator to the chosen item.",
      props: [
        {
          name: "size",
          type: '"default" | "compact"',
          default: '"default"',
          description: "The look, which the items and the indicator follow:",
          values: [
            {
              name: "default",
              description:
                "36px on a muted track, with a raised indicator. For page toolbars and filters.",
            },
            {
              name: "compact",
              description:
                "28px with no track and 13px text. For card and chat headers.",
            },
          ],
        },
        {
          name: "value",
          type: "string | null",
          description:
            "The chosen value. Pass it with `onValueChange` to control it.",
        },
        {
          name: "defaultValue",
          type: "string | null",
          description:
            "The value chosen at first, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when someone or a form reset changes the value. `details.cancel()` keeps the old one.",
        },
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          description:
            "Lays the items out in a row or a column. The arrow keys of both axes work either way.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Disables every item: none can be focused or chosen, and nothing is submitted.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description:
            "Keeps the items focusable and the value submitted, but stops changes.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the value submits under in a form. Without it, nothing is submitted.",
        },
        {
          name: "required",
          type: "boolean",
          default: "false",
          description: "Blocks the form submit until an item is chosen.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The id of the form it belongs to, when it sits outside that form.",
        },
        {
          name: "loop",
          type: "boolean",
          default: "true",
          description:
            "Whether the arrow keys wrap from the last item to the first.",
        },
        {
          name: "controller",
          type: "SegmentedControlController",
          description:
            "From `createSegmentedControlController()`, to read, set or focus it from code.",
        },
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "The items. As a function, the control no longer adds the indicator, and you render `SegmentedControlIndicator` yourself.",
        },
      ],
    },
    {
      component: "SegmentedControlItem",
      description:
        "One option: a button with the `radio` role. Text and icons go in as children.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "What the value becomes when this item is chosen.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Skips the item: the arrow keys pass it and it can't be chosen.",
        },
      ],
    },
    {
      component: "SegmentedControlIndicator",
      description:
        "The background that slides behind the chosen item, sized from the `--segmented-control-indicator-*` variables. Screen readers skip it.",
      props: [
        {
          name: "followHover",
          type: "boolean",
          default: "false",
          description:
            "Follows the item under the pointer, and returns to the chosen one when the pointer leaves.",
        },
      ],
    },
  ],
  accessibility: [
    "It is a radio group: the control has the `radiogroup` role and each item is a button with the `radio` role, backed by a hidden native radio for forms.",
    "Name it with `aria-label`, or with a `FieldLabel` inside a `Field`. An icon-only item needs its own `aria-label`.",
    "The control is a single tab stop, on the chosen item. The arrow keys of both axes move and choose, skip disabled items and wrap; Space chooses the focused item.",
    "Items show a 3px focus ring. The indicator is decorative, and its slide turns off with reduced motion.",
  ],
}
