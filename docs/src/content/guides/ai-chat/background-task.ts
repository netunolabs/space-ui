import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "finishes-as-link",
      title: "From progress to result",
      description:
        '`progress` draws a 2px bar under the line while it runs; `value` is the current step. `notifyMenu` turns the bell into a menu of channels. When the app swaps the task for `ready` with `href`, the whole line becomes the link to the result and screen readers hear "Carrossel de presentes pronto".',
    },
    {
      id: "retry-and-cancel",
      title: "Retry, queue and cancel",
      description:
        '`onRetry` adds "Tentar de novo" to a failed task, and the app puts it back in the queue. `onCancel` adds "Cancelar" while it is queued, running or waiting. An empty `progress` runs the bar without an estimate. You write the `verb` for each status: "Exportar", "Na fila:", "Exportando".',
    },
    {
      id: "tasks-card",
      title: "The card above the composer",
      description:
        '`BackgroundTasksCard` lists what keeps running while the conversation goes on, each with its running time and "Parar". A task with `agent` shows that agent\'s avatar in place of the spinner. When a row leaves with the focus inside, the focus moves to the next row\'s "Parar", or the previous one after the last row. The card goes away with the last task here, so the app moves the focus to the composer then.',
    },
  ],
  api: [
    {
      component: "BackgroundTask",
      description:
        "One line in the conversation for work that takes minutes or days, such as rendering a video or waiting for data.",
      props: [
        {
          name: "status",
          type: '"queued" | "running" | "waiting" | "ready" | "cancelled" | "failed"',
          default: '"running"',
          description: "Where the task is.",
          values: [
            {
              name: "queued",
              description: "A clock icon, for a task waiting its turn.",
            },
            {
              name: "running",
              description:
                "A spinner and a shining verb, with the `progress` bar and the bell.",
            },
            {
              name: "waiting",
              description:
                'A clock icon, for a task that waits until a set time: "Vou conferir o CPA amanhã às 9h".',
            },
            {
              name: "ready",
              description:
                "A green check at full strength. With `href`, the whole line links to the result.",
            },
            {
              name: "cancelled",
              description: 'Dimmed, with "cancelado".',
            },
            {
              name: "failed",
              description:
                'A red X and "falhou" in red. With `onRetry`, "Tentar de novo".',
            },
          ],
        },
        {
          name: "verb",
          type: "string",
          description:
            'The verb in the tense of the status, which you write for each one: "Gerando", "Gerar", "Na fila:".',
        },
        {
          name: "object",
          type: "ReactNode",
          description: 'What the task works on: "o Reels de Natal".',
        },
        {
          name: "title",
          type: "string",
          description:
            "The text of the tooltip, of the announcement and of the bar's name. By default, `verb` and `object` when they are text.",
        },
        {
          name: "meta",
          type: "ReactNode",
          description:
            "A note after the sentence: the estimate and the step, the reason of a failure, the size of the result. It truncates; when it is text, its `title` keeps it whole.",
        },
        {
          name: "progress",
          type: "{ value?: number | null; max?: number; label?: string }",
          description:
            "The steps, in a bar shown only while `running`. `value` is the current step out of `max`, which is 1 by default; without `value` the bar runs with no estimate. `label` names the bar, by default the `title`.",
        },
        {
          name: "href",
          type: "string",
          description: "The result. On `ready`, the whole line links to it.",
        },
        {
          name: "link",
          type: "{ href: string; label: string }",
          description: 'A link next to the line, such as "Ver agendadas".',
        },
        {
          name: "onCancel",
          type: "() => void",
          description:
            "Adds Cancelar while `queued`, `running` or `waiting`. Switch the task to `cancelled` in it.",
        },
        {
          name: "cancelLabel",
          type: "string",
          default: '"Cancelar"',
          description: "The text of the cancel button.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Adds Tentar de novo while `failed`.",
        },
        {
          name: "retryLabel",
          type: "string",
          default: '"Tentar de novo"',
          description: "The text of the retry button.",
        },
        {
          name: "notify",
          type: "boolean",
          description: "Whether the bell is on, when the app controls it.",
        },
        {
          name: "defaultNotify",
          type: "boolean",
          default: "false",
          description: "Whether the bell starts on.",
        },
        {
          name: "onNotifyChange",
          type: "(notify: boolean) => void",
          description:
            "Adds the bell while `running`, which turns the notice on and off.",
        },
        {
          name: "notifyLabel",
          type: "string",
          default: '"Me avise quando ficar pronto"',
          description: "The name and tooltip of the bell.",
        },
        {
          name: "notifyMenu",
          type: "NotifyMenuOptions",
          description:
            "Adds the bell while `running`, as a menu of channels, `{ channels, value, defaultValue, onValueChange }`. The shape is on the Action receipt page.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the root, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "BackgroundTasksCard",
      description:
        'The raised card above the composer, "Em segundo plano" with a count, one row per task.',
      props: [
        {
          name: "tasks",
          type: "BackgroundTaskItem[]",
          required: true,
          description: "The tasks, in order.",
        },
        {
          name: "title",
          type: "string",
          default: '"Em segundo plano"',
          description: "The card's title, next to the count.",
        },
        {
          name: "stopLabel",
          type: "string",
          default: '"Parar"',
          description:
            'The text of each stop button. Its name adds the task: "Parar: Gerando o carrossel".',
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed current time for the running clocks, for tests and server rendering.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the card, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "BackgroundTaskItem",
      description: "The shape of each task in `tasks`.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description: "What is running. It truncates, whole in its `title`.",
        },
        {
          name: "startedAt",
          type: "Date | number | string",
          description: "When it began; the time runs from it.",
        },
        {
          name: "duration",
          type: "number",
          description: "Seconds to show, when there is no `startedAt`.",
        },
        {
          name: "agent",
          type: "{ hue: AgentHue }",
          description:
            "The agent doing it, by its `AgentAvatar` hue. The avatar takes the place of the spinner.",
        },
        {
          name: "onStop",
          type: "() => void",
          description: "Adds the stop button.",
        },
        {
          name: "id",
          type: "string",
          description:
            "A stable key. Without it, the position and the text are the key.",
        },
      ],
    },
  ],
  accessibility: [
    'The bar is a `progressbar` named by the task, and screen readers hear the step, "etapa 2 de 3", or "em andamento" without an estimate.',
    'A change of status is announced, such as "Carrossel de presentes pronto" or "Exportar o relatório de novembro, cancelado"; the first render is not.',
    "When Cancelar or Tentar de novo goes away with the change, the focus moves to the line instead of getting lost.",
    "On `ready` with `href`, the line is a single link, with no button inside it.",
    "The bell is a toggle with `aria-pressed` or, with `notifyMenu`, a menu of checkbox items.",
    'In the card, each stop button names its task, "Parar: Gerando o carrossel de presentes", so a list of them reads apart.',
    'When a row leaves the card with the focus inside, the focus moves to the next "Parar", or to the previous one if the row was the last. The card only does this when the focus fell to the page body, so an app that moves the focus itself, to the composer for example, keeps it there. If the card leaves with its last task, the app chooses where the focus goes.',
    "With reduced motion, the spinner stops and the bar without an estimate stays still at half width.",
  ],
}
