import type { Guide } from "../../types"

const statusType = '"running" | "done" | "error" | "stopped" | "waiting"'
const toneType =
  '"default" | "inherit" | "faint" | "foreground" | "success" | "warning" | "danger"'

export const guide: Guide = {
  examples: [
    {
      id: "statuses",
      title: "Status and verb tense",
      description:
        'Give `verb` the three tenses and the row picks one from `status`: "Agendando" while it runs, "Agendou" when done, "Agendar" with "falhou" or "interrompido". The time runs from `startedAt` while the step runs and shows `duration` after. Here only the failure has a detail, so only then the row opens.',
    },
    {
      id: "pill-and-tally",
      title: "A pill and a tally",
      description:
        "`WorkRowPill` puts the post in a pill, with its icon first, and `tally` adds a count at the right that is cut before the title. With an element as the `object`, pass `title`: the default only uses the text parts. `waiting` keeps the row at full strength with an amber icon.",
    },
    {
      id: "expand-all",
      title: "Opening rows from your app",
      description:
        "`open` and `onOpenChange` keep each row's state in your app, so one button can open or close them all. The header still toggles its own row.",
    },
    {
      id: "from-parts",
      title: "Composed from parts",
      description:
        "When the sentence mixes verbs, a pill and an object in its own order, build the row from its parts. `collapsible` turns the header into the button that opens the `WorkRowPanel`.",
    },
  ],
  api: [
    {
      component: "WorkRow",
      description:
        "The shortcut for a common step: icon, verb, object, time and status word in one line. With children, the header becomes a button and the children open in a nested line below.",
      props: [
        {
          name: "verb",
          type: "string | { running: string; done: string; failed?: string }",
          required: true,
          description:
            "What the agent does. Given as `{ running, done, failed }`, the row picks the tense from `status`: `failed` is used for `error` and `stopped`, and falls back to `done`.",
        },
        {
          name: "object",
          type: "ReactNode",
          description: "What it acts on, in medium weight, such as a pill.",
        },
        { name: "icon", type: "Icon", description: "A Tabler icon first." },
        {
          name: "status",
          type: statusType,
          default: '"done"',
          description: "Where the step is: the tense, ink and status word.",
          values: [
            {
              name: "running",
              description: "In progress: the verb shines, the time runs.",
            },
            {
              name: "done",
              description: "Finished: the row fades so the answer stands out.",
            },
            {
              name: "error",
              description: 'Failed: "falhou" in red. Put the reason inside.',
            },
            {
              name: "stopped",
              description: 'Stopped by the person: "interrompido".',
            },
            {
              name: "waiting",
              description: "Waits for the person: full strength, amber icon.",
            },
          ],
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description: "When a running step started; it shows from 2 s.",
        },
        {
          name: "duration",
          type: "number",
          description: "Seconds it took, shown once done. Hidden below 2 s.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description: "A fixed clock for the running time (tests, SSR).",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The detail, usually `WorkRowLines`. Empty text, `false` or an empty list do not make the row open.",
        },
        {
          name: "nested",
          type: '"line" | "deep" | "flush" | false',
          default: '"line"',
          description: "How the detail is indented under the header.",
          values: [
            { name: "line", description: "A 1px line at the left, the usual." },
            { name: "deep", description: "Up to the text, as in reasoning." },
            {
              name: "flush",
              description: "No line, for rows inside rows, as in a summary.",
            },
            {
              name: "false",
              description: "The children go straight in the panel: a card.",
            },
          ],
        },
        {
          name: "tally",
          type: "ReactNode",
          description:
            'A count or a change at the right of the title, such as "12 de 15" or "R$ 1.200 → R$ 1.600/dia". It is cut before the title.',
        },
        {
          name: "statusText",
          type: "ReactNode",
          description: 'Replaces "falhou" and "interrompido", or adds one.',
        },
        {
          name: "statusTone",
          type: '"neutral" | "danger" | "warning"',
          description: "Its color: `danger` on `error`, else `neutral`.",
        },
        {
          name: "title",
          type: "string",
          description:
            "The full sentence in the native tooltip, which matters when the title is cut. By default the verb, the object and the status word, when they are text.",
        },
        {
          name: "iconTone",
          type: toneType,
          description: "The icon color; by default it follows the row.",
        },
        {
          name: "shine",
          type: 'boolean | "title"',
          description:
            '`true` makes the verb shine in any status, such as while waiting for a permission; `"title"` makes the whole title shine. By default the verb shines while running.',
        },
        {
          name: "tone",
          type: '"live" | "finished" | "strong"',
          description: "The ink, which `status` sets by default.",
          values: [
            { name: "live", description: "Normal ink, brighter on hover." },
            { name: "finished", description: "Faded, for a step that ended." },
            {
              name: "strong",
              description: "Full strength that never fades: notices, receipts.",
            },
          ],
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the detail is open, with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the detail starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the header opens or closes the detail.",
        },
      ],
    },
    {
      component: "WorkRowLines",
      description:
        "The most common detail: 13px lines in secondary ink, with `b` and `strong` in medium weight and full ink for names.",
      props: [],
    },
    {
      component: "WorkRowNote",
      description:
        "A small, faint line, such as the source and period under the lines.",
      props: [],
    },
    {
      component: "WorkRowPill",
      description:
        "The object in a pill. Put the post icon (with `aria-hidden`) or an `AgentAvatar` of size 14 first.",
      props: [],
    },
    {
      component: "WorkRowTally",
      description:
        "The count at the right of the title, for rows built from parts. It does not wrap or shrink; give it `shrink` and `truncate` classes to let it cut.",
      props: [],
    },
    {
      component: "WorkRowRoot",
      description:
        'The root of a row built from parts. It holds the status and the open state. `verbFor(verb, status)` gives the tense the shortcut uses, and `STATUS_WORDS` its words, "falhou" and "interrompido".',
      props: [
        {
          name: "status",
          type: statusType,
          default: '"done"',
          description: "Where the step is. The verb, icon and ink follow it.",
        },
        {
          name: "tone",
          type: '"live" | "finished" | "strong"',
          description:
            "The ink, which `status` sets by default. Use `live` on a summary with a failure, so it does not fade.",
        },
        {
          name: "collapsible",
          type: "boolean",
          default: "false",
          description:
            "Turns the `WorkRowHeader` into the button that opens the `WorkRowPanel`. Leave it off when the title has a link.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the panel is open, to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Whether the panel starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the header opens or closes the panel.",
        },
      ],
    },
    {
      component: "WorkRowHeader",
      description:
        "The 28px line. In a `collapsible` row it is a `button` with a chevron that shows on hover and focus; otherwise a `div`.",
      props: [],
    },
    {
      component: "WorkRowIcon",
      description: "The icon in a 14px box, hidden from screen readers.",
      props: [
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon, or children such as an `AgentAvatar`.",
        },
        {
          name: "tone",
          type: toneType,
          description: "Faded when done, amber while waiting, by default.",
        },
        {
          name: "stroke",
          type: "number",
          default: "1.75",
          description: "The stroke width of the icon.",
        },
      ],
    },
    {
      component: "WorkRowTitle",
      description:
        "The verb and the object. It is the only part that is cut with an ellipsis, so the time and the status stay in view.",
      props: [
        {
          name: "title",
          type: "string",
          description:
            "The full sentence in the native tooltip. It goes here and not on the button, so screen readers do not hear it twice.",
        },
        {
          name: "shine",
          type: "boolean",
          default: "false",
          description: "The whole title shines, not only the verb.",
        },
      ],
    },
    {
      component: "WorkRowVerb",
      description: "A verb in the row's ink. It shines while the row runs.",
      props: [
        {
          name: "active",
          type: "boolean",
          description:
            "Turns the shine on or off. `false` keeps commas and brackets still between verbs that shine.",
        },
      ],
    },
    {
      component: "WorkRowObject",
      description: "The object in medium weight.",
      props: [],
    },
    {
      component: "WorkRowDuration",
      description:
        'The time of the step: short on screen ("14 s") and in full for screen readers. It hides below 2 s.',
      props: [
        {
          name: "seconds",
          type: "number",
          description: "Seconds a finished step took.",
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description: "When a running step started; it ticks each second.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description: "A fixed clock for the running time.",
        },
        {
          name: "strong",
          type: "boolean",
          description: "Object ink in medium weight, as in the turn summary.",
        },
      ],
    },
    {
      component: "WorkRowStatusText",
      description:
        'The status word after the time, such as "falhou" or "recusou".',
      props: [
        {
          name: "tone",
          type: '"neutral" | "danger" | "warning"',
          default: '"neutral"',
          description: "The color of the word.",
          values: [
            { name: "neutral", description: 'Faint, such as "interrompido".' },
            { name: "danger", description: 'Red, for "falhou".' },
            {
              name: "warning",
              description:
                "Amber, for a no or a request for changes from another agent.",
            },
          ],
        },
      ],
    },
    {
      component: "WorkRowPanel",
      description:
        "The detail of a `collapsible` row. It opens and closes in 150ms and, closed, leaves the DOM unless `keepMounted`.",
      props: [
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the closed panel in the page, hidden, so a field in it keeps what was typed.",
        },
      ],
    },
    {
      component: "WorkRowNested",
      description: "Indents the detail under the header.",
      props: [
        {
          name: "variant",
          type: '"line" | "deep" | "flush"',
          default: '"line"',
          description:
            "`line` with a 1px line, `deep` indented up to the text, `flush` for rows inside rows, with no line.",
        },
      ],
    },
  ],
  accessibility: [
    "With a detail, the header is a `button` with `aria-expanded`, and Enter or Space opens and closes it. Without one, it is plain text with no button.",
    'The button is named by its text, and the time is read in full, such as "7 segundos", while the screen shows "7 s".',
    "The full sentence sits in the `title` of the text, not of the button, so screen readers do not hear it twice.",
    "Closed, the detail leaves the DOM, so Tab goes straight to the next row.",
    'Icons are hidden from screen readers, and failures are said in words, "falhou" or "interrompido", not only in color.',
    "Keyboard focus shows a ring inside the header and the same ink and chevron as hover.",
    "The shine stops and the panel opens without animation when the system asks for reduced motion; the shine also pauses off screen.",
  ],
}
