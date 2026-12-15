import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "range",
      title: "A date range",
      description:
        '`mode="range"` takes two inputs, the second with `end`, and the value becomes `[start, end]`. Two months side by side need `months={2}` on the root and on `DatePickerCalendar`; `anchor` lines the popup up with the whole field. `maxDays` caps the length, counting both ends.',
    },
    {
      id: "presets",
      title: "Shortcuts and a clear button",
      description:
        "Anything you put in `DatePickerContent` sits beside the calendar, such as a column of `DatePickerPreset` buttons that pick a date and close the popup. `DatePickerClear` hides while there is no date; give it an icon and an `aria-label`.",
    },
    {
      id: "in-a-form",
      title: "Limits in a form",
      description:
        "`min`, `max` and `unavailable` apply to typing and to the calendar: weekends are struck through, and a typed Saturday marks the input invalid. With `name` the form gets an ISO date, and inside a `Field` a failed submit shows `FieldError`.",
    },
    {
      id: "in-a-popover",
      title: "A calendar in a popover",
      description:
        '`DatePickerCalendar` also styles the `Calendar` of `@ui-sdk/react/calendar`, with no input, so you can put it in a `Popover` with other controls. `size="compact"` and `variant="neutral"` give the 300px calendar of the chat cards. `Calendar` reads the page\'s language, so pass `locale` to match the pickers.',
    },
  ],
  api: [
    {
      component: "DatePicker",
      description:
        'The root: a `div` that holds the value and the open state, with `data-open` and `data-invalid` to style from. Values are ISO strings such as `"2026-12-18"`, with no time or time zone.',
      props: [
        {
          name: "mode",
          type: '"single" | "range"',
          default: '"single"',
          description: "One date, or a range from a start to an end.",
        },
        {
          name: "value",
          type: "string | [string, string] | null",
          description:
            "The chosen date, or `[start, end]` in range mode. Pass it with `onValueChange` to control it.",
        },
        {
          name: "defaultValue",
          type: "string | [string, string] | null",
          description:
            "The value it starts with, when uncontrolled. A form reset goes back to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when a day is picked, a typed date is committed with Enter or on leaving the input, or a preset or Clear is pressed. A range changes once both ends are set.",
        },
        {
          name: "locale",
          type: "string",
          default: '"pt-BR"',
          description:
            'The language of the input format, the hint and the month and day names. The kit sets Brazilian Portuguese; pass `"en-US"` for month-first dates.',
        },
        {
          name: "min",
          type: "string",
          description: "The earliest date that can be typed or picked.",
        },
        {
          name: "max",
          type: "string",
          description: "The latest date that can be typed or picked.",
        },
        {
          name: "unavailable",
          type: "DateMatchers",
          description:
            "Dates that can't be picked: ISO dates, `{ from, to }`, `{ weekday: [0, 6] }` for weekends, `{ before }`, `{ after }` or a function. They stay focusable and show struck through.",
        },
        {
          name: "months",
          type: "number",
          default: "1",
          description:
            "How many months show side by side. Pass the same number to `DatePickerCalendar`.",
        },
        {
          name: "pageBy",
          type: '"month" | "page"',
          description:
            "Whether the arrows turn one month or every month shown.",
        },
        {
          name: "minDays",
          type: "number",
          description: "The fewest days a range can span, counting both ends.",
        },
        {
          name: "maxDays",
          type: "number",
          description: "The most days a range can span, counting both ends.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the ISO date submits under. In range mode, both ends submit under it unless you set `startName` and `endName`.",
        },
        {
          name: "startName",
          type: "string",
          description: "The name a range's start submits under.",
        },
        {
          name: "endName",
          type: "string",
          description: "The name a range's end submits under.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Blocks the form submit until there is a date.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Stops typing, opening and picking. The field fades.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Lets the user open the calendar and look, but not change the value.",
        },
        {
          name: "closeOnSelect",
          type: "boolean",
          default: "true",
          description:
            "Whether picking a date, a range's end or a preset closes the popup.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the popup is open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "onOpenChange",
          type: "(open, details) => void",
          description: "Runs when the popup wants to open or close.",
        },
        {
          name: "defaultMonth",
          type: "string",
          description:
            "The month it shows first, such as `\"2027-01\"`. Defaults to the chosen date's month, else today's.",
        },
      ],
    },
    {
      component: "DatePickerField",
      description:
        "The box that holds the inputs and the buttons, with the border and the focus ring. A `div`; it turns red while an input is invalid.",
      props: [],
    },
    {
      component: "DatePickerInput",
      description:
        "A text input that reads dates in the locale's order, and also ISO dates and digits with no separators. It commits on Enter or on leaving it.",
      props: [
        {
          name: "end",
          type: "boolean",
          description:
            "Makes it the end of a range. The input without it holds the start, or the date.",
        },
      ],
    },
    {
      component: "DatePickerTrigger",
      description:
        "The button that opens the calendar, with a calendar icon. Its default name is “Escolher data” (“Escolher datas” in range mode), followed by the chosen date, as the kit's default labels are in Portuguese. Pass `aria-label` to name it in your app's language.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description: "Replaces the calendar icon.",
        },
      ],
    },
    {
      component: "DatePickerHint",
      description:
        "A `span` that describes the input, in small muted text. Without children it shows the format.",
      props: [
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "A function receives `placeholder`, the format, and `example`, the last day of this year in that format.",
        },
      ],
    },
    {
      component: "DatePickerContent",
      description:
        "The popup, a dialog beside the field in the browser's top layer.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description:
            "What the popup holds, in a row. Without children it shows one `DatePickerCalendar`.",
        },
        {
          name: "anchor",
          type: "Element | string | null",
          description:
            "What it lines up with instead of the trigger, such as the whole `DatePickerField` of a range.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          description: "How it lines up with the anchor.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "6",
          description: "The gap to the anchor, in pixels.",
        },
      ],
    },
    {
      component: "DatePickerCalendar",
      description:
        "The styled calendar: the month heading, the arrows and the grids of days. Works inside `DatePickerContent` or a `Calendar`.",
      props: [
        {
          name: "months",
          type: "number",
          default: "1",
          description: "How many grids it draws. Match the root's `months`.",
        },
        {
          name: "size",
          type: '"default" | "compact"',
          default: '"default"',
          description: "The size of the days and the heading.",
          values: [
            {
              name: "default",
              description:
                "36px days and a centered heading between the arrows. Pickers in forms.",
            },
            {
              name: "compact",
              description:
                "32px days that fit a 300px popover, with the heading on the left. Chat cards and popovers shared with other controls.",
            },
          ],
        },
        {
          name: "variant",
          type: '"default" | "neutral"',
          default: '"default"',
          description: "The color of the chosen day.",
          values: [
            {
              name: "default",
              description: "Aurora, with a dot under today.",
            },
            {
              name: "neutral",
              description:
                "The foreground color, with a ring around today. Where the brand color stays off, as in the chat.",
            },
          ],
        },
      ],
    },
    {
      component: "DatePickerPreset",
      description:
        "A button that picks a value and closes the popup. It is highlighted while its value is the chosen one.",
      props: [
        {
          name: "value",
          type: "string | [string, string]",
          required: true,
          description:
            "The date it picks, or `[start, end]` in range mode. A value outside the limits disables it.",
        },
      ],
    },
    {
      component: "DatePickerClear",
      description:
        "Empties the value and focuses the input. It hides while there is no date.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The icon. It has none by default; pass one with an `aria-label` on the button.",
        },
      ],
    },
  ],
  accessibility: [
    'Follows the WAI-ARIA date picker dialog: a plain text input, a button with `aria-haspopup="dialog"`, and a dialog that holds a grid of days.',
    "Opening moves focus to the chosen date, else today, and the arrow keys move between days. Alt+Down Arrow opens it from the input. Picking a day or Escape closes it and returns focus where it opened from: the trigger, or the input.",
    "Label the input with a `FieldLabel` or `aria-label`; `DatePickerHint` describes it. Text that isn't a date sets `aria-invalid` and keeps the previous value.",
    "Day names come from `locale`, but some labels are fixed in Portuguese: the trigger and the popup are named “Escolher data” (the trigger adds the chosen date, read in `locale`), and the month arrows “Mês anterior” and “Próximo mês”. Pass `aria-label` to the trigger and the popup, and change the arrows in `date-picker.tsx`, to match your app.",
    "Today has `aria-current` and a dot or a ring, and unavailable days stay focusable and are struck through, so neither depends on color alone.",
    "The popup animation turns off with reduced motion.",
  ],
}
