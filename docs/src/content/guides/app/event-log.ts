import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "live",
      title: "Events that arrive",
      description:
        "Add each event at the end of `events`, with an `id` that doesn't change. The rows that are already there don't render again, and the open ones stay open. `emptyLabel` shows until the first event.",
    },
    {
      id: "from-your-data",
      title: "From your own data",
      description:
        "Any line becomes an entry: the HTTP status is the `kind`, picks the `tone`, and the whole line is the `detail`.",
    },
    {
      id: "clock-times",
      title: "Times of day",
      description:
        "`at` is a number and `formatTime` writes it, so it can be a timestamp. These events have no `detail`, so their rows don't expand.",
    },
    {
      id: "panel",
      title: "In a side panel",
      description:
        "The log grows with its events, and the panel around it scrolls. A summary that doesn't fit is cut, with the whole text in its `title`, and `collapsedDepth` keeps each detail short.",
    },
  ],
  api: [
    {
      component: "EventLog",
      description:
        "An `ol` with one row per event: its time, its kind and a summary in a single line, or the summary under the kind when the log is under 20rem wide. A row with a `detail` is a button that opens a `JsonView`.",
      props: [
        {
          name: "events",
          type: "EventLogEntry[]",
          required: true,
          description:
            "The events, in the order they show. Each one is `{ id, at, kind, tone?, summary, detail? }`.",
        },
        {
          name: "label",
          type: "string",
          default: '"Events"',
          description: "The list's accessible name.",
        },
        {
          name: "emptyLabel",
          type: "ReactNode",
          default: '"No events yet"',
          description: "Shown in place of the list while there are no events.",
        },
        {
          name: "formatTime",
          type: "(at: number) => string",
          default: '"+" + Math.round(at) + " ms"',
          description:
            "Writes each event's time. Define it outside the component: a new function on each render makes every row render again.",
        },
        {
          name: "collapsedDepth",
          type: "number",
          default: "Infinity",
          description:
            "The depth from which each detail starts folded, as in `JsonView`.",
        },
        {
          name: "copyLabel",
          type: "string",
          default: '"Copy JSON"',
          description: "The name of the copy button in each open row.",
        },
        {
          name: "copiedLabel",
          type: "string",
          default: '"Copied"',
          description:
            "The button's name and the announcement for 2 seconds after it copies.",
        },
      ],
    },
    {
      component: "EventLogEntry",
      description: "A type, not a component: one event of the list.",
      attributes: false,
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description:
            "Identifies the event. An open row stays open while its `id` is the same.",
        },
        {
          name: "at",
          type: "number",
          required: true,
          description:
            "When it happened, in milliseconds since the start of the request or the job, unless `formatTime` reads it another way.",
        },
        {
          name: "kind",
          type: "string",
          required: true,
          description:
            "The type of the event, in the colored label. It also names the JSON tree when the row opens.",
        },
        {
          name: "tone",
          type: "EventLogTone",
          default: '"neutral"',
          description:
            "The color of the kind. The default is `neutral`, because most events in a log only carry content.",
          values: [
            {
              name: "neutral",
              description: "An event that only carries content.",
            },
            { name: "info", description: "Something started or connected." },
            { name: "success", description: "It finished well." },
            {
              name: "warning",
              description: "Worth a look, such as a retry or a tool call.",
            },
            { name: "danger", description: "It failed." },
          ],
        },
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            "The event in a few words, on one line. What doesn't fit is cut.",
        },
        {
          name: "detail",
          type: "unknown",
          description:
            "What the row opens, as JSON. Without it, the row doesn't expand; `null` is a value, so it does.",
        },
      ],
    },
  ],
  accessibility: [
    "The list is an `ol` with its own name, so a screen reader says how many events there are and the place of each one.",
    "A row with a `detail` is a button with `aria-expanded`: Enter and Space open it, and Tab then goes into its JSON. A row without one is plain text, out of the Tab order.",
    "Each open tree takes the name of its event's kind, so several open rows don't all sound the same.",
    "The kind is always written out, so the tone never carries the meaning alone.",
    "New events are not announced, because a log can get dozens per second. Announce the result in your own live region.",
  ],
}
