import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "running",
      title: "While the turn runs",
      description:
        '`status="running"` with `startedAt` reads "Trabalhando" with a time that ticks in the object\'s ink. When the turn ends, pass `duration` and the line fades and reads "Trabalhou por" and the time, such as "15 s". The rows inside stay closed until the person opens them.',
    },
    {
      id: "lazy-detail",
      title: "Loading the detail on demand",
      description:
        'With `detail="idle"`, the rows are fetched only when needed: `onLoad` runs when the person opens the line, or rests the mouse on it for 80ms. Set `loading`, then `ready` or `error`. The switch starts on, so the first fetch fails and shows "Tentar de novo", which calls `onLoad` again when there is no `onRetry`.',
    },
    {
      id: "older-activity",
      title: "Earlier activity",
      description:
        '`onLoadOlder` adds "Carregar atividade anterior" at the top of a long turn. Return a Promise and the button stays busy until it settles; pass `undefined` once there is nothing older.',
    },
  ],
  api: [
    {
      component: "TurnSummary",
      description:
        "One quiet line, with no icon, that holds all the work of a turn above the answer. It opens to the reasoning, summaries and rows of that turn.",
      props: [
        {
          name: "status",
          type: '"running" | "done"',
          default: '"done"',
          description: "Where the turn is.",
          values: [
            {
              name: "running",
              description:
                '"Trabalhando", with shine and a time that ticks from `startedAt`.',
            },
            {
              name: "done",
              description:
                '"Trabalhou por 1 min 28 s", faded, or just "Trabalhou" without `duration`.',
            },
          ],
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description:
            "When the turn started, while it runs. The time shows from 2 s.",
        },
        {
          name: "duration",
          type: "number",
          description:
            'Seconds the finished turn took, inside the verb. Below 2 s the line says only "Trabalhou".',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the running time, for tests and server rendering.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The rows of the turn: `ReasoningRow`, `StepsSummary`, `WorkRow`. Without children, `onLoad` or a `detail` other than `ready`, the line does not open.",
        },
        {
          name: "detail",
          type: '"idle" | "loading" | "error" | "ready"',
          default: '"ready"',
          description: "Where the rows are, when you fetch them on demand.",
          values: [
            {
              name: "idle",
              description:
                "Not fetched yet. The line can open, and opening it calls `onLoad`.",
            },
            {
              name: "loading",
              description:
                "Being fetched: a skeleton in place of the rows, after 150ms.",
            },
            {
              name: "error",
              description:
                '"Não deu para carregar os detalhes." and a "Tentar de novo" button.',
            },
            {
              name: "ready",
              description: "The children show.",
            },
          ],
        },
        {
          name: "onLoad",
          type: "() => void",
          description:
            "Asks for the rows while `detail` is `idle`: on open, and after the mouse rests 80ms on the line.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            'Runs on "Tentar de novo" after a failure. Without it, the button calls `onLoad`.',
        },
        {
          name: "onLoadOlder",
          type: "() => unknown",
          description:
            'Adds "Carregar atividade anterior" above the rows. A returned Promise keeps the button busy until it settles.',
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the rows are open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the rows.",
        },
      ],
    },
  ],
  accessibility: [
    'The line is a `button` with `aria-expanded`, named by the verb and the time in full, such as "Trabalhou por 1 minuto e 28 segundos". Enter or Space opens and closes it.',
    'While the rows load, a skeleton with the name "Carregando os detalhes" stands in, and a polite live region says "Carregando os detalhes" and then "Detalhes carregados". It only speaks while the line is open, so the hover preload stays silent.',
    'A failure is an alert, and it also describes the "Tentar de novo" button, so whoever tabs to it hears why.',
    "When the skeleton or the retry button goes away with the focus on it, the focus moves to what replaced it, never to the page.",
    'While the older activity loads, "Carregar atividade anterior" keeps the focus, is marked busy and disabled, and says "Buscando a atividade anterior" after a second.',
    "The shine stops and the rows open without animation when the system asks for reduced motion.",
  ],
}
