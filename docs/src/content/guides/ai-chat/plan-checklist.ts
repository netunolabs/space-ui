import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "plan-in-progress",
      title: "A plan that moves",
      description:
        "Your app keeps one item `active` and updates the statuses as the agent works. While `running`, the line shows the active item's `summary` and stays open; when you set `done`, it shows the count and closes by itself. `verb` names the work.",
    },
    {
      id: "finished-with-failure",
      title: "Finished with a failure",
      description:
        'A `failed` item turns red and the line counts it, "1 falhou", even when closed. `explanation` says what the agent did about it, and `duration` the time the plan took. `defaultOpen` starts it open.',
    },
    {
      id: "above-composer",
      title: "In the card above the composer",
      description:
        "`PlanItemList` is the list alone, without the row. Here it fills a raised `ChatCard`, named by the card's title through `aria-labelledby`, so the plan stays in view while the conversation scrolls.",
    },
  ],
  api: [
    {
      component: "PlanChecklist",
      description:
        "A row in the conversation that opens to the plan. The header says what is being done now, or how much is done.",
      props: [
        {
          name: "items",
          type: "PlanItem[]",
          required: true,
          description: "The plan, in order, with the status of each item.",
        },
        {
          name: "status",
          type: '"running" | "done"',
          default: '"running"',
          description: "Whether the agent is still working on the plan.",
          values: [
            {
              name: "running",
              description:
                "The verb shines and the header shows the active item. Opens by itself.",
            },
            {
              name: "done",
              description:
                'Dimmed, with "2 de 4 feitos" in the header. Closes by itself.',
            },
          ],
        },
        {
          name: "explanation",
          type: "ReactNode",
          description:
            "Why the plan is like this, or what changed, above the items.",
        },
        {
          name: "verb",
          type: "{ running: string; done: string }",
          default:
            '{ running: "Atualizando o plano", done: "Atualizou o plano" }',
          description: "The verb of the header in each tense.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "The seconds the plan took, after the header. Under 2 s it is hidden.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether it is open, when the app controls it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open. Without it, it follows `status`; any change of `status` goes back to following it.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes it.",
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
      component: "PlanItem",
      description: "The shape of each item in `items`.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description:
            "What the item is. A long text is cut with an ellipsis and stays whole in its `title`.",
        },
        {
          name: "status",
          type: '"pending" | "active" | "done" | "failed"',
          required: true,
          description: "Where the item is.",
          values: [
            {
              name: "pending",
              description: "An empty square, in muted text.",
            },
            {
              name: "active",
              description:
                "Raised on the page's background, with shine. Keep one at a time.",
            },
            {
              name: "done",
              description:
                "A green checked square, with the text struck through.",
            },
            {
              name: "failed",
              description: "A red crossed square, on a red tint.",
            },
          ],
        },
        {
          name: "summary",
          type: "string",
          description:
            "A short form of `text` for the header while the item is active, so it fits on a phone.",
        },
        {
          name: "id",
          type: "string",
          description:
            "A stable key. Without it, the position and the text are the key.",
        },
      ],
    },
    {
      component: "PlanItemList",
      description:
        "The list of items alone, for the card above the composer. Name it with `aria-label` or `aria-labelledby`.",
      props: [
        {
          name: "items",
          type: "PlanItem[]",
          required: true,
          description: "The items, in order.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `ul`, which also takes the other `ul` attributes.",
        },
      ],
    },
    {
      component: "PlanItemRow",
      description: "One item, as an `li`, for a list you build yourself.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description: "What the item is.",
        },
        {
          name: "status",
          type: '"pending" | "active" | "done" | "failed"',
          required: true,
          description: "Where the item is, as in `PlanItem`.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the `li`.",
        },
      ],
    },
    {
      component: "PlanPhases",
      description:
        "The phases of a job split among agents, each one a group that opens to its tasks. `MultiAgentFlow` renders it; the shapes are on the Multi-agent workflow page, as `FlowPhase` and `FlowTask`.",
      props: [
        {
          name: "phases",
          type: "PlanPhase[]",
          required: true,
          description:
            "The phases, in order. A phase with a running or failed task opens by itself.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed current time for the running tasks' clocks, for tests and server rendering.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the wrapper.",
        },
      ],
    },
  ],
  accessibility: [
    "The header is a button with `aria-expanded`, opened by Enter and Space. Closed, the list leaves the page, so Tab skips it.",
    'Each item says its state in a visually hidden word after the text, such as "Escrever o resumo, pendente". On screen, done and failed items change the square\'s icon and the active one is raised and bold, so color is never the only sign.',
    'The failure count in the header, "1 falhou", is text, not only a red mark.',
    "A text cut with an ellipsis stays whole in the `title` of the item and of the header.",
    'In `PlanPhases`, each phase is a button that says its count, "2 de 3", and ", concluída" when every task is done.',
    "The shine of the header and of the active item stops with reduced motion.",
  ],
}
