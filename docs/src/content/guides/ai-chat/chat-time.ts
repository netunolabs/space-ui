import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "relative",
      title: "Relative times in a history",
      description:
        '`format="relative"` counts back from `now`: "agora", "há 12 min", "há 3 h", "ontem, 18:40", then the day, with the year when it is not this year. With a fixed `now` the text never changes; without it, it updates every minute.',
    },
    {
      id: "elapsed",
      title: "A timer that ends in a duration",
      description:
        "Press export: `ElapsedTime` counts from `startedAt` while the job runs, and `min={1}` hides it during the first second. When the job ends, a `Duration` with the final seconds takes its place.",
    },
    {
      id: "time-zone",
      title: "Time zones and calendar days",
      description:
        '`timeZone` moves the time of the post between cities, while a date without a time, such as `"2026-12-24"`, is a calendar day and stays the 24th in every zone.',
    },
  ],
  api: [
    {
      component: "ChatTime",
      description:
        "A `time` element with the date in a Brazilian format and the full date as its `title`. It renders nothing for an invalid date.",
      props: [
        {
          name: "date",
          type: "Date | number | string",
          required: true,
          description:
            'The moment, as a `Date`, a timestamp or an ISO string. A `"YYYY-MM-DD"` string is a day with no time.',
        },
        {
          name: "format",
          type: '"time" | "day" | "day-time" | "relative"',
          default: '"time"',
          description: "How the date reads.",
          values: [
            {
              name: "time",
              description: '"14:31", under a message from today.',
            },
            {
              name: "day",
              description: '"qui, 10 dez", for a date without a time.',
            },
            {
              name: "day-time",
              description: '"qui, 10 dez, 14:31", for something scheduled.',
            },
            {
              name: "relative",
              description:
                '"há 5 min", "ontem, 18:40", for lists such as the history.',
            },
          ],
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "The reference of `relative`. Without it, the text updates every minute and only shows up after hydration.",
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description: "An IANA time zone. A date without a time ignores it.",
        },
      ],
    },
    {
      component: "Duration",
      description:
        "A `time` element for a length of time: short on screen, in full words for screen readers.",
      props: [
        {
          name: "seconds",
          type: "number",
          required: true,
          description:
            "The length in seconds. Below one second it shows milliseconds.",
        },
        {
          name: "min",
          type: "number",
          default: "0",
          description:
            "Below this, it renders nothing, such as a step that took less than a second.",
        },
        {
          name: "format",
          type: '"short" | "clock"',
          default: '"short"',
          description: "How it reads on screen.",
          values: [
            {
              name: "short",
              description: '"4 s", "2 min 5 s", "1 h 10 min".',
            },
            {
              name: "clock",
              description: '"0:42", "12:05", "1:05:09", for audio and video.',
            },
          ],
        },
      ],
    },
    {
      component: "ElapsedTime",
      description:
        "A `Duration` that counts from `startedAt`. It takes `min` and `format` too.",
      props: [
        {
          name: "startedAt",
          type: "Date | number | string",
          required: true,
          description: "When the work started.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed end, for a test or a server render. Without it, the time counts every second while it is on screen.",
        },
      ],
    },
    {
      component: "useNow",
      description:
        "The clock behind the live texts: `useNow(intervalMs, enabled?)` returns `Date.now()` and renders again on each tick. The rows are its arguments.",
      props: [
        {
          name: "intervalMs",
          type: "number",
          required: true,
          description:
            "How often it ticks, such as `60_000` for a text in minutes.",
        },
        {
          name: "enabled",
          type: "boolean",
          default: "true",
          description:
            "Off, it schedules nothing and keeps the last value. Turning it on reads the time again at once.",
        },
      ],
    },
  ],
  accessibility: [
    "`ChatTime` renders a `time` element with a machine-readable `dateTime` and the full date in `title`, such as “quinta-feira, 10 de dezembro de 2026, 14:31”.",
    "`Duration` hides the short text from screen readers and gives them the full words instead: “4 s” is read as “4 segundos”. Its `dateTime` is an ISO duration, such as `PT4S`.",
    "`ElapsedTime` is not a live region, so the count is not read aloud every second; announce the end of the work yourself if it matters.",
    "The timer stops counting while it is off screen or the tab is hidden, and catches up when it comes back.",
  ],
}
