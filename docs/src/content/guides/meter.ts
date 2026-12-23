import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "formats",
      title: "Formats and ranges",
      description:
        "`format` takes `Intl.NumberFormat` options, such as a unit or a currency, or a function that writes the text. Without a percent style the meter shows the value itself, and `min` and `max` set where it sits on the track.",
    },
    {
      id: "value-label",
      title: "A short value, a full sentence",
      description:
        "`MeterValue` with children shows your text instead of the formatted value. `getValueLabel` gives screen readers the whole reading, such as 42 of 48 ads approved, 88%.",
    },
    {
      id: "alert-threshold",
      title: "Alert threshold",
      description:
        'The meter follows the `value` you pass; there is no change callback. `alertAt` on `MeterIndicator` sets the percent where the bar turns red, 80 here instead of 90. Say the same thing in text, since color alone doesn\'t reach everyone; a `role="status"` line lets screen readers hear it change.',
    },
  ],
  api: [
    {
      component: "Meter",
      description:
        "The root, with the `meter` role. It lays out the label and the value on one line and the track under them.",
      props: [
        {
          name: "value",
          type: "number",
          required: true,
          description:
            "The reading. Outside `min` and `max`, the fill, the percent and `aria-valuenow` stay at the edge.",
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
          name: "format",
          type: "Intl.NumberFormatOptions | (value) => string",
          description:
            'How the value reads, on screen and to screen readers. Without it, the percent between `min` and `max`; any other style, like `{ style: "unit", unit: "gigabyte" }`, shows the value itself.',
        },
        {
          name: "locale",
          type: "string",
          description:
            "The locale of digits and separators. Without it, the page's `lang` once it loads, or the browser's language.",
        },
        {
          name: "getValueLabel",
          type: "(value, details) => string",
          description:
            "What screen readers hear instead of the formatted value. `details` has `formatted`, `percent`, `min` and `max`.",
        },
        {
          name: "aria-label",
          type: "string",
          description: "Names the meter when there is no `MeterLabel`.",
        },
      ],
    },
    {
      component: "MeterLabel",
      description: "The visible name of the meter, in medium weight.",
      props: [],
    },
    {
      component: "MeterValue",
      description:
        "Shows the formatted value at the end of the line, in tabular figures. Children replace the text. Screen readers skip it, since the meter already reads its value.",
      props: [],
    },
    {
      component: "MeterTrack",
      description: "The bar: 8px tall, full width, in the secondary color.",
      props: [],
    },
    {
      component: "MeterIndicator",
      description:
        "The fill, as wide as the value. It is the emphasis color, and red from `alertAt` on.",
      props: [
        {
          name: "alertAt",
          type: "number",
          default: "90",
          description:
            "The percent of the range from which the fill turns red (`bg-destructive`).",
        },
      ],
    },
  ],
  accessibility: [
    "`Meter` has the `meter` role with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, and it is named by `MeterLabel` or an `aria-label`.",
    "Screen readers hear the formatted value, or the text from `getValueLabel`; `MeterValue` is hidden from them so the number isn't read twice.",
    "The red fill past `alertAt` is only color: when crossing it matters, say it in text too.",
    "A meter is a reading, not a control: it takes no focus and no keys. For a task moving toward completion, such as an upload, use a progress bar.",
    "The fill's width and color transition turns off with reduced motion.",
  ],
}
