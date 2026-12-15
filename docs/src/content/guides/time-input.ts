import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "business-hours",
      title: "Business hours",
      description:
        "`min` and `max` mark a time outside them as invalid: the box turns red and a form will not submit it. Here the field also passes `invalid` to show a `FieldError` right away, computed from the controlled value.",
    },
    {
      id: "presets",
      title: "Suggested times",
      description:
        "Controlled with `value` and `onValueChange`, so buttons can set the time. Erase a segment and the value becomes `null` until every segment is filled again.",
    },
    {
      id: "twelve-hour-form",
      title: "12-hour clock in a form",
      description:
        'With `locale="en-US"` and `hourCycle={12}` the field shows AM and PM, and still submits a 24-hour time under its `name`. `required` blocks a submit while it is empty.',
    },
  ],
  api: [
    {
      component: "TimeInput",
      description:
        'A group of segments, one per part of the time, and a hidden input that submits it. The value is always a 24-hour string such as `"14:30"`, whatever clock it shows.',
      props: [
        {
          name: "value",
          type: "string | null",
          description:
            'The time, when controlled: `"14:30"`, `"14:30:15"` with seconds, or `null` while empty or partly filled.',
        },
        {
          name: "defaultValue",
          type: "string | null",
          description:
            "The time it starts with, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs once every segment holds something, and with `null` when one is emptied. `details.reason` says why, and `details.cancel()` keeps the old time.",
        },
        {
          name: "locale",
          type: "string",
          default: '"pt-BR"',
          description:
            "The language of the separators and of the default clock. The kit sets Brazilian Portuguese, a 24-hour clock.",
        },
        {
          name: "hourCycle",
          type: "12 | 24",
          description: "Overrides the locale's clock.",
          values: [
            {
              name: "12",
              description: "Hours 1 to 12 and an AM/PM segment.",
            },
            {
              name: "24",
              description: "Hours 0 to 23, with no AM/PM segment.",
            },
          ],
        },
        {
          name: "granularity",
          type: '"hour" | "minute" | "second"',
          default: '"minute"',
          description: "The smallest unit it shows.",
          values: [
            {
              name: "hour",
              description: "The hour alone, for slots on the hour.",
            },
            {
              name: "minute",
              description: "Hours and minutes, for most schedules.",
            },
            {
              name: "second",
              description: "Adds seconds, such as a video timestamp.",
            },
          ],
        },
        {
          name: "min",
          type: "string",
          description:
            'The earliest valid time, such as `"08:00"`. An earlier one sets `data-invalid`.',
        },
        {
          name: "max",
          type: "string",
          description:
            'The latest valid time, such as `"20:00"`. A later one sets `data-invalid`.',
        },
        {
          name: "name",
          type: "string",
          description: "The name the 24-hour time submits under.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The `id` of the form it belongs to, when it is not inside it.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Blocks the form submit while it is empty.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Keeps the segments focusable, but the time cannot change.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Dims the field and takes the segments out of the tab order.",
        },
        {
          name: "controller",
          type: "TimeInputController",
          description:
            "From `createTimeInputController()` in `@ui-sdk/react/time-input`: `getValue`, `setValue`, `clear` and `focus` from anywhere.",
        },
      ],
    },
  ],
  accessibility: [
    "The root is a group named by the `FieldLabel`, or by your `aria-label`. Each segment is a spinbutton with its value and range, named by its unit in the locale's language: `hora` and `minuto` with the kit's pt-BR.",
    "Typing digits fills a segment and moves to the next one on its own. ArrowUp and ArrowDown step the focused segment and wrap around; ArrowLeft and ArrowRight move between segments.",
    "Tab goes through the segments and then out. Backspace empties a segment, then moves back.",
    "A time outside `min` and `max` sets `aria-invalid` on the segments and turns the border red. Say why in a `FieldError`, since color alone does not tell.",
    "The focused segment shows the `accent` background, and the whole box shows the 3px focus ring.",
  ],
}
