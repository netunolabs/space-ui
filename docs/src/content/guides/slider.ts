import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "range",
      title: "Range",
      description:
        "An array value gives one thumb per number. `thumbLabels` names each thumb, the `FieldLabel` names the group, and `minStepsBetweenThumbs` keeps them apart: here, at least five years.",
    },
    {
      id: "save-on-commit",
      title: "Save when the drag ends",
      description:
        "`onValueChange` runs on every step, to move the controlled value. `onValueCommit` runs once, when the pointer lifts or the key comes up, so the budget is saved once per drag instead of on every step.",
    },
    {
      id: "composed",
      title: "Composed from parts",
      description:
        'Pass your own `SliderControl` with a `SliderTrack`, a `SliderIndicator` and a `SliderThumb` to change the shape. `thumbAlignment="edge"` keeps the thumb inside the track at both ends. `format` is what screen readers hear, and a function as the children of `SliderValue` shows it your way.',
    },
  ],
  api: [
    {
      component: "Slider",
      description:
        "The root: a group around the thumbs. Without children it renders a `SliderControl` with one thumb per number of the value.",
      props: [
        {
          name: "value",
          type: "number | number[]",
          description:
            "The value: a number for one thumb, or an array for a range. Pass it with `onValueChange` to control the slider.",
        },
        {
          name: "defaultValue",
          type: "number | number[]",
          default: "min",
          description:
            "The value at first, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs on every step of a drag or a key. `details.thumb` says which thumb moved, and `details.cancel()` stops it.",
        },
        {
          name: "onValueCommit",
          type: "(value, details) => void",
          description:
            "Runs once a change ends: the pointer lifts, the key comes up or a screen reader adjusts it. Save here.",
        },
        {
          name: "min",
          type: "number",
          default: "0",
          description: "The lowest value.",
        },
        {
          name: "max",
          type: "number",
          default: "100",
          description: "The highest value.",
        },
        {
          name: "step",
          type: "number",
          default: "1",
          description: "How far one step moves, counted from `min`.",
        },
        {
          name: "largeStep",
          type: "number",
          default: "10 steps",
          description:
            "How far Page Up, Page Down and Shift with an arrow move.",
        },
        {
          name: "minStepsBetweenThumbs",
          type: "number",
          default: "0",
          description:
            "How many steps apart the thumbs of a range stay. They never pass each other.",
        },
        {
          name: "thumbLabels",
          type: "string[]",
          description:
            "The accessible name of each thumb, in order, when the slider renders its own control.",
        },
        {
          name: "format",
          type: "Intl.NumberFormatOptions | (value) => string",
          description:
            'How values read for screen readers and in `SliderValue`, such as `{ style: "currency", currency: "USD" }`.',
        },
        {
          name: "locale",
          type: "string",
          description:
            "The locale of `format`. Defaults to the page's `lang`, then the browser's language.",
        },
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          description:
            "The axis. A vertical slider grows upward and takes the height of its parent, at least 10rem.",
        },
        {
          name: "thumbAlignment",
          type: '"center" | "edge"',
          default: '"center"',
          description: "Where a thumb sits on its value:",
          values: [
            {
              name: "center",
              description:
                "Centered on it, so half the thumb hangs past the track at the ends. For the default small round thumb.",
            },
            {
              name: "edge",
              description:
                "Kept inside the track, flush with its ends. For wide or square thumbs.",
            },
          ],
        },
        {
          name: "name",
          type: "string",
          description:
            'The name it submits under in a form: the number, or a range as `"start/end"`.',
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "The thumbs can't be focused or moved, and nothing is submitted.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description:
            "Keeps the thumbs focusable and the value submitted, but stops changes.",
        },
        {
          name: "required",
          type: "boolean",
          default: "false",
          description:
            "Sets `data-required`. A slider always has a value, so it never blocks a form.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The id of the form it belongs to, when it sits outside that form.",
        },
        {
          name: "controller",
          type: "SliderController",
          description:
            "From `createSliderController()`, to read, set or focus it from code.",
        },
      ],
    },
    {
      component: "SliderControl",
      description:
        "Where presses land: a press moves the nearest thumb and starts a drag. Without children it renders the track, the indicator and one thumb per number.",
      props: [
        {
          name: "thumbLabels",
          type: "string[]",
          description:
            'The accessible name of each thumb, in order, such as `["Youngest age", "Oldest age"]`.',
        },
      ],
    },
    {
      component: "SliderTrack",
      description:
        "The rail the thumbs move along, 6px thick. Thumbs and the indicator are placed in percentages of it.",
      props: [],
    },
    {
      component: "SliderIndicator",
      description:
        "The filled part of the track: up to the thumb, or between the two thumbs of a range.",
      props: [],
    },
    {
      component: "SliderThumb",
      description:
        'What you drag. It holds a hidden `input type="range"`, which is what takes focus.',
      props: [
        {
          name: "index",
          type: "number",
          default: "0",
          description:
            "Which number of the value it moves. Give each thumb of a range its own.",
        },
        {
          name: "aria-label",
          type: "string",
          description:
            "Names the thumb. A single thumb in a `Field` takes the `FieldLabel` instead.",
        },
      ],
    },
    {
      component: "SliderValue",
      description:
        "The value as `format` writes it, with a range joined by an en dash. Its children can be a function of `{ value, text }`.",
      props: [],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA slider pattern, and the multi-thumb pattern for ranges: each thumb is a native range input inside a group.",
    "A single thumb in a `Field` is named by the `FieldLabel`, and the `FieldDescription` describes it. Each thumb of a range needs its own name, from `thumbLabels` or `aria-label`.",
    "The arrow keys move one `step`; Page Up, Page Down and Shift with an arrow move by `largeStep`; Home and End go to the ends, or as far as the other thumb allows. Tab moves through the thumbs in order.",
    "`format` sets what screen readers hear for each value, such as a currency or a percentage.",
    "The thumb shows a 3px focus ring. A disabled slider leaves the tab order.",
  ],
}
