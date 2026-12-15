import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "custom-states",
      title: "States outside the presets",
      description:
        'Without `status`, pick the `tone` and the `mark` and write the word as children, as for the connections of an account. `mark` takes any Tabler icon, `"dot"`, `"pulse"` for something running, or `null` for the word alone.',
    },
    {
      id: "time-zone",
      title: "Date and time zone",
      description:
        '`at` adds the day and the time to the preset word, as in "Agendado · sex, 11 dez, 18:00". `timeZone` sets the zone of that time, here switched to Lisbon for the campaign in Portugal. Presets without `at`, such as Em veiculação, keep the word alone.',
    },
  ],
  api: [
    {
      component: "StatusLabel",
      description:
        "A 20px label with a mark and a word, for the state of a post, an ad or a task. It renders a `span` and takes its props.",
      props: [
        {
          name: "status",
          type: '"draft" | "queued" | "pending-approval" | "approved" | "scheduled" | "published" | "live" | "paused" | "failed" | "needs-you"',
          description:
            "A preset that sets the tone, the mark and the word. `tone`, `mark` and `children` override each part.",
          values: [
            {
              name: "draft",
              description: 'Gray dot, "Rascunho": not sent anywhere yet.',
            },
            {
              name: "queued",
              description:
                'Gray clock, "Na fila": waiting its turn, such as for the connection to come back.',
            },
            {
              name: "pending-approval",
              description:
                'Amber clock, "Aguardando aprovação": someone else has to approve it.',
            },
            {
              name: "approved",
              description: 'Green check, "Aprovado": cleared to go out.',
            },
            {
              name: "scheduled",
              description:
                'Blue calendar, "Agendado": set to go out, with the day and time from `at`.',
            },
            {
              name: "published",
              description: 'Green check, "Publicado": it is out.',
            },
            {
              name: "live",
              description:
                'Green pulsing dot, "Em veiculação": an ad that is running.',
            },
            {
              name: "paused",
              description: 'Gray pause, "Pausado": stopped on purpose.',
            },
            {
              name: "failed",
              description:
                'Red triangle, "Falhou": it did not go out. A triangle, because an X reads as a close button.',
            },
            {
              name: "needs-you",
              description:
                'Amber dot, "Precisa de você": waiting for the person who is looking at it.',
            },
          ],
        },
        {
          name: "tone",
          type: '"neutral" | "info" | "success" | "warning" | "danger"',
          default: '"neutral"',
          description:
            "The color of the background, the text and the mark. Without it, the preset's tone.",
          values: [
            {
              name: "neutral",
              description: "Gray: at rest, nothing to do.",
            },
            { name: "info", description: "Blue: planned or in progress." },
            { name: "success", description: "Green: done or working well." },
            {
              name: "warning",
              description: "Amber: someone has to act soon.",
            },
            { name: "danger", description: "Red: it failed or is blocked." },
          ],
        },
        {
          name: "mark",
          type: 'Icon | "dot" | "pulse" | null',
          description:
            "What comes before the word: a Tabler icon, or one of these. Without it, the preset's mark, and nothing when there is no `status`.",
          values: [
            { name: "dot", description: "A 6px dot in the tone." },
            {
              name: "pulse",
              description:
                "The same dot, pulsing, for something happening now.",
            },
            {
              name: "null",
              description: "No mark, even when the preset has one.",
            },
          ],
        },
        {
          name: "at",
          type: "string | number | Date",
          description:
            'Adds the day and the time to the preset word: "Agendado · sex, 11 dez, 18:00". It has no effect with `children`.',
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description: 'The IANA time zone of `at`, such as `"Europe/Lisbon"`.',
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            'The word, in place of the preset\'s, such as a shorter "Agendado · sex 18:00".',
        },
        {
          name: "title",
          type: "string",
          description:
            "The tooltip. By default it is the text of the label, so the whole text stays available when it is cut at 240px.",
        },
      ],
    },
  ],
  accessibility: [
    "The word is always there: the color and the mark never carry the state alone.",
    "The icons and dots are hidden from screen readers, which read only the word, in the flow of the row.",
    "Text longer than 240px is cut with an ellipsis, and the `title` keeps the whole text, also when the children mix text and numbers.",
    "The `live` pulse stops with reduced motion and while the label is off the screen.",
    "The label is not a live region, so a change of state is not announced. When it matters, say it with `useAnnouncer`, or move the focus to the row as the demo above does.",
  ],
}
