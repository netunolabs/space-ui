import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "numbers",
      title: "Numbers, times and no change",
      description:
        '`value` shows one value as before and after: the old one struck through, an arrow and the new one. `kind` picks the icon. `unchanged` records a review that changed nothing, with your own sentence in place of "Sem mudança".',
    },
    {
      id: "approval",
      title: "A proposal to approve",
      description:
        '`waiting` keeps the proposal at full strength with an amber icon until the person decides. Approved, the row runs and then reads "Ampliou"; declined, `refused` fades it and adds "recusada". The `text` parts show what was removed and what was added.',
    },
    {
      id: "object-panel",
      title: "An object that opens a panel",
      description:
        "`onObjectClick` turns the object into a link-style button that opens your side panel, here a `Drawer`. The row stays static, so the detail goes in the panel, and a failure's `reason` shows right below the row.",
    },
  ],
  api: [
    {
      component: "ChangeDiff",
      description:
        "A work row for a change the agent made or proposed. Open, it shows the before and after in a card, in place of a file diff.",
      props: [
        {
          name: "verb",
          type: "string | { running: string; done: string; failed?: string }",
          required: true,
          description:
            '"Alterando a legenda do", "Alterou a legenda do", "Alterar a legenda do". The failed form is used for `error`, `stopped` and `refused`.',
        },
        {
          name: "object",
          type: "ReactNode",
          description: "What changed, such as the post or the campaign.",
        },
        {
          name: "kind",
          type: '"text" | "budget" | "audience" | "schedule"',
          default: '"text"',
          description: "Picks the icon of the row.",
          values: [
            {
              name: "text",
              description: "A caption or a text, with a pencil.",
            },
            { name: "budget", description: "A budget, with a coin." },
            { name: "audience", description: "An audience, with a target." },
            {
              name: "schedule",
              description: "A date or time, with a calendar.",
            },
          ],
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon in place of the one from `kind`.",
        },
        {
          name: "objectIcon",
          type: "Icon",
          description: "Puts the object in a pill, with this icon first.",
        },
        {
          name: "onObjectClick",
          type: "() => void",
          description:
            "Turns the object into a button that opens your side panel. The row becomes static: `open`, `defaultOpen` and `onOpenChange` no longer apply, and the detail goes in the panel.",
        },
        {
          name: "tally",
          type: "ReactNode",
          description:
            'The change at the right of the title, such as "+2 hashtags" or "R$ 300 → R$ 450/dia". It is cut before the title.',
        },
        {
          name: "status",
          type: '"running" | "done" | "error" | "stopped" | "waiting" | "refused"',
          default: '"done"',
          description: "Where the change is.",
          values: [
            {
              name: "running",
              description: "Changing: the verb shines and the time runs.",
            },
            { name: "done", description: "Changed, faded." },
            {
              name: "error",
              description: 'Failed: "falhou" in red, with the `reason` inside.',
            },
            { name: "stopped", description: 'Stopped: "interrompida".' },
            {
              name: "waiting",
              description:
                "A proposal waiting for approval: full strength, with an amber icon.",
            },
            {
              name: "refused",
              description:
                'A proposal the person declined: faded, with "recusada".',
            },
          ],
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description:
            "When a running change started. The time shows from 2 s.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "Seconds the change took, shown once it is no longer running.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the running time, for tests and server rendering.",
        },
        {
          name: "text",
          type: "{ before: DiffPart[]; after: DiffPart[] }",
          description:
            'A text before and after, in parts: a string stays the same, `{ removed }` is struck through and `{ added }` is underlined. For example `["Presente ", { removed: "perfeito" }, " para você"]`.',
        },
        {
          name: "value",
          type: "{ label: string; from: ReactNode; to: ReactNode; note?: ReactNode }",
          description:
            'One value that changed, such as a budget: the old one struck through, an arrow and the new one, with `note` after it, such as "por dia".',
        },
        {
          name: "unchanged",
          type: "boolean | ReactNode",
          description:
            'The agent reviewed and changed nothing. `true` says "Sem mudança"; a text says why.',
        },
        {
          name: "reason",
          type: "ReactNode",
          description:
            "Why the change failed. It takes the place of the card, or shows below a row with `onObjectClick`.",
        },
        {
          name: "title",
          type: "string",
          description:
            "The full sentence in the native tooltip, which matters when the line is cut. Pass it when `object` or `tally` is not plain text: the default only uses text.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the card is open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the card starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the header opens or closes the card.",
        },
      ],
    },
  ],
  accessibility: [
    "With a detail, the header is a `button` with `aria-expanded`, and Enter or Space opens and closes it. Without one, the row is plain text.",
    'Removed and added text are `del` and `ins` with hidden words, "removido:" and "acrescentado:", so screen readers say what changed. On screen they are struck through and underlined, not only red and green.',
    'In a `value`, the old value is in `s` with a hidden "antes:" and the new one in `b` with "depois:". The arrow is hidden from screen readers.',
    'Status words are text: "falhou", "interrompida", "recusada".',
    "With `onObjectClick`, the object is a real `button` named by its text, and the row has no button of its own, so there is never a button inside a button.",
    "The icons are hidden from screen readers, and the shine stops when the system asks for reduced motion.",
  ],
}
