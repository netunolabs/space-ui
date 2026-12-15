import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "live",
      title: "While the steps run",
      description:
        "Running, the summary speaks in the present, shines, and opens by itself so each step shows up as it starts. Update the counts in `segments` as steps arrive. When it ends, it moves to the past, fades and closes, unless the person opened or closed it.",
    },
    {
      id: "current-step",
      title: "One line for the current step",
      description:
        '`current` puts the step that is running in place of the count, with its icon and its time: "Gerando variação 2 de 4". Once the status is `done`, the count comes back, closed, and opens to one row per variation.',
    },
    {
      id: "failed",
      title: "When a step fails",
      description:
        '`failed` adds "(1 falhou)" in red and keeps the summary from fading, so the failure is not missed. The failed step keeps its reason in its own detail, and a step that can open lifts the 240px cap of the box.',
    },
  ],
  api: [
    {
      component: "StepsSummary",
      description:
        "One counted line, with no icon, for a group of similar steps. The steps go in the children and open below it, in a box up to 240px tall.",
      props: [
        {
          name: "segments",
          type: "{ verb: string | { running: string; done: string; failed?: string }; object?: ReactNode }[]",
          required: true,
          description:
            'The counted parts of the sentence, joined with commas: `{ verb: { running: "Lendo", done: "Leu" }, object: "48 comentários" }`. The first verb is capitalized and the others lowercased for you.',
        },
        {
          name: "status",
          type: '"running" | "done" | "error" | "waiting"',
          default: '"done"',
          description: "Where the group is. It sets the tense and the ink.",
          values: [
            {
              name: "running",
              description:
                "Present tense with shine. The summary opens by itself while it runs.",
            },
            {
              name: "done",
              description: "Past tense, faded, right above the answer.",
            },
            {
              name: "error",
              description:
                "Ended with a failure, in the past tense. Pair it with `failed` so it does not fade.",
            },
            {
              name: "waiting",
              description:
                'Only waiting for the person, such as "Aguardando aprovação para agendar 3 posts": full strength.',
            },
          ],
        },
        {
          name: "failed",
          type: "number",
          default: "0",
          description:
            'How many steps failed: "(1 falhou)", "(2 falharam)". Above 0, a finished summary keeps its normal ink instead of fading.',
        },
        {
          name: "current",
          type: "{ icon?: Icon; verb: string; object?: string; startedAt?: string | number | Date }",
          description:
            "While running, the step in progress replaces the count, with its icon and a time that ticks from `startedAt`.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the time of `current`, for tests and server rendering.",
        },
        {
          name: "scroll",
          type: "boolean",
          default: "true",
          description:
            "Keeps the steps in a box up to 240px tall that follows the end while it runs. A step with a detail of its own lifts the cap by itself; `false` drops the box.",
        },
        {
          name: "title",
          type: "string",
          description:
            "The full sentence in the native tooltip, which matters when the line is cut. By default the segments that are text and the count of failures.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The steps, usually `WorkRow`s, with no indent. Without them the summary is a plain line with no button.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the steps are open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open. Like a click, it counts as a choice, so the summary no longer opens and closes with `status`.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the steps.",
        },
      ],
    },
  ],
  accessibility: [
    'With steps inside, the line is a `button` with `aria-expanded`, named by the whole sentence, such as "Leu 18 mensagens do direct, consultou métricas de 4 anúncios". Enter or Space opens and closes it.',
    'A failure is said in words, "(1 falhou)", and not only in red.',
    'When the steps are taller than the box, it becomes a region named "Etapas" with a tab stop, so the keyboard can scroll it. While running, it follows the end until the person scrolls up.',
    "Closed, the steps leave the DOM, so Tab goes straight past the summary.",
    "The shine stops and the box opens without animation when the system asks for reduced motion.",
  ],
}
