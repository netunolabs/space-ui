import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "composer-card",
      title: "The card above the composer",
      description:
        "`MultiAgentFlowCard` keeps the flow in view while the conversation goes on. It starts closed, with the count, the running time and a strip with one segment per phase; a click opens the phases, and the one with an agent at work comes open.",
    },
    {
      id: "when-it-fails",
      title: "When a flow fails",
      description:
        'In the conversation, `MultiAgentFlow` says "falhou" and stays closed until the person opens it. The card opens by itself, and only on the phase that got stuck, with the failed task in red and the ones it held back marked "parado".',
    },
    {
      id: "stacked-flows",
      title: "More than one flow",
      description:
        '`MultiAgentFlowStack` shows the first flow in front, with "+1 fluxo" and two edges behind it. The front card becomes a button that calls `onShowAll`; here it opens a dialog with every flow.',
    },
  ],
  api: [
    {
      component: "MultiAgentFlow",
      description:
        "The row in the conversation for a large job split among agents, such as a whole campaign. It opens to the phases, and the body scrolls past 640px.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: 'The name of the flow: "Lançamento Sérum C".',
        },
        {
          name: "phases",
          type: "FlowPhase[]",
          required: true,
          description:
            'The phases, in order, with their tasks. The header counts the tasks done: "(3/7 etapas)".',
        },
        {
          name: "status",
          type: '"queued" | "running" | "done" | "failed" | "stopped"',
          default: '"running"',
          description: "Where the flow is.",
          values: [
            {
              name: "queued",
              description: '"Na fila:" and the number of steps.',
            },
            {
              name: "running",
              description:
                '"Rodando o fluxo", with shine and the time running. Opens by itself and stays open when it ends.',
            },
            {
              name: "done",
              description: '"Rodou o fluxo", dimmed.',
            },
            {
              name: "failed",
              description: '"Rodar o fluxo" with "falhou" in red.',
            },
            {
              name: "stopped",
              description:
                '"Rodar o fluxo" with "interrompido", for a flow the person stopped.',
            },
          ],
        },
        {
          name: "verb",
          type: "string | { running: string; done: string; failed?: string }",
          default:
            '{ running: "Rodando o fluxo", done: "Rodou o fluxo", failed: "Rodar o fluxo" }',
          description:
            "The verb before the name, in each tense. `failed` serves `stopped` too.",
        },
        {
          name: "startedAt",
          type: "Date | number | string",
          description:
            "When the flow began. While `running`, the time runs from it.",
        },
        {
          name: "duration",
          type: "number",
          description: "The seconds the flow took, once it ended.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed current time for the running clocks, for tests and server rendering.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the phases are open, when the app controls it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open. Without it, it opens when the flow starts running.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the phases.",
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
      component: "MultiAgentFlowCard",
      description:
        "The raised card above the composer, with the name, the count, the time and a strip with one segment per phase.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The name of the flow.",
        },
        {
          name: "phases",
          type: "FlowPhase[]",
          required: true,
          description: "The phases, in order, with their tasks.",
        },
        {
          name: "status",
          type: '"queued" | "running" | "done" | "failed" | "stopped"',
          default: '"running"',
          description:
            'Only `running` and `failed` open to the phases. Every status but `running` shows a label at the end: "Na fila", "Concluído", "Falhou" or "Cancelado".',
        },
        {
          name: "startedAt",
          type: "Date | number | string",
          description:
            "The start of a running flow, for the time in the header.",
        },
        {
          name: "duration",
          type: "number",
          description: "The total time in seconds, for a flow that ended.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "Freezes the clocks of the header and of the tasks, as in tests.",
        },
        {
          name: "more",
          type: "number",
          default: "0",
          description:
            'How many other flows are behind this one, shown as "+2 fluxos". With it, the card does not open.',
        },
        {
          name: "label",
          type: "string",
          description:
            'The name screen readers hear in place of the visible header. By default "Fluxo:", the name and the progress.',
        },
        {
          name: "onShowAll",
          type: "() => void",
          description:
            "With `more`, makes the card a button that opens the list of every flow.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the phases are open, when the app controls it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open. Without it, it opens by itself only on `failed`.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the phases.",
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
      component: "MultiAgentFlowStack",
      description:
        "Two or more flows above the composer: the first in front, static and with the count, and two edges behind it. With one flow, it is that flow's card; with none, nothing.",
      props: [
        {
          name: "flows",
          type: "MultiAgentFlowCardProps[]",
          required: true,
          description: "The flows; the first one goes in front.",
        },
        {
          name: "onShowAll",
          type: "() => void",
          description:
            "Opens the list of every flow, from a click on the front card.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the wrapper, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "FlowPhase",
      description: "The shape of each phase in `phases`.",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
          description:
            "The phase's name. Its button counts the tasks done, such as 2/3.",
        },
        {
          name: "tasks",
          type: "FlowTask[]",
          required: true,
          description:
            "The tasks of the phase. A phase with a running or failed task opens by itself.",
        },
        {
          name: "id",
          type: "string",
          description:
            "A stable key. Without it, the position and the title are the key.",
        },
      ],
    },
    {
      component: "FlowTask",
      description: "The shape of each task in a phase.",
      props: [
        {
          name: "agent",
          type: "{ name: string; hue: AgentHue }",
          required: true,
          description: "The agent doing it, with its avatar and name in bold.",
        },
        {
          name: "text",
          type: "string",
          required: true,
          description:
            'What the agent does, after its name: "escrevendo 4 legendas", "revisar os anúncios".',
        },
        {
          name: "status",
          type: '"queued" | "running" | "done" | "failed" | "paused"',
          required: true,
          description: "Where the task is.",
          values: [
            {
              name: "queued",
              description: 'A dashed circle and "na fila".',
            },
            {
              name: "running",
              description:
                "A spinner, with the text shining and the time running from `startedAt`.",
            },
            { name: "done", description: "A check and the `duration`." },
            {
              name: "failed",
              description: "A red X, with the text in red.",
            },
            {
              name: "paused",
              description:
                'A pause icon and "parado", for a task held back by a failure or a stop.',
            },
          ],
        },
        {
          name: "startedAt",
          type: "Date | number | string",
          description: "When a running task began.",
        },
        {
          name: "duration",
          type: "number",
          description: "The seconds the task took.",
        },
        {
          name: "id",
          type: "string",
          description:
            "A stable key. Without it, the position, the agent and the text are the key.",
        },
      ],
    },
  ],
  accessibility: [
    "The conversation row and the card that opens are buttons with `aria-expanded`, opened by Enter and Space, and so is each phase.",
    'The card reads as one sentence, "Fluxo: Campanha de Natal, 2 de 5 etapas"; its visible header, with the counts and the strip, is hidden from screen readers.',
    'In the stack, the front card says how many flows there are before the one in front: "2 fluxos rodando. Na frente: …".',
    'Each task says its state in a word, such as "feito" or "na fila", never with the icon alone, and each phase says its count, "2 de 3".',
    'When the phases scroll, they are a region named "Fases de" plus the flow\'s name, which Tab reaches to scroll by keyboard.',
    "The pulse of the active segment, the spinners and the shine stop with reduced motion and while off screen.",
  ],
}
