import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "stacked",
      title: "Several cards at once",
      description:
        '`stacked` folds the cards into the first one, with the edges of the others behind it and a +2 pill. A click on it opens the stack and `onStackedChange` reports it, so the "Empilhar os cartões" toggle stays in step. A `StackCard` without children only informs, and `count` puts a number at its end. Dismissing the model notice takes it out of the stack and hands focus to the toggle.',
    },
    {
      id: "custom-card",
      title: "A card of your own",
      description:
        '`StackCard` is the frame of the ready cards: `icon`, `title`, `summary`, an `action` at the end of the header and a body in the children. `shine` makes the icon shine while the work runs. Without any card, the stack renders nothing, as after canceling here; the cancel hands focus to "Gerar as imagens de novo", since the card leaves.',
    },
  ],
  api: [
    {
      component: "ComposerStack",
      description:
        "The column of cards above the composer. The cards keep the order of the children; with none, it renders nothing. It also takes the props of a `div`.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description:
            "The cards. A product order that reads well: workflows, background work, plan mode, tasks, agents, notices, requests.",
        },
        {
          name: "stacked",
          type: "boolean",
          description:
            "Folds the cards into the first, to control it with `onStackedChange`.",
        },
        {
          name: "defaultStacked",
          type: "boolean",
          default: "false",
          description: "Whether it starts folded, when uncontrolled.",
        },
        {
          name: "onStackedChange",
          type: "(stacked: boolean) => void",
          description: "Runs when a click on the folded stack opens it.",
        },
      ],
    },
    {
      component: "StackCard",
      description:
        "One card: a 36px header and an optional body that opens below it. It also takes the props of a `section`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The name of the card for screen readers: "Tarefas da Pesquisa de pauta".',
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The bold start of the header.",
        },
        {
          name: "summary",
          type: "ReactNode",
          description:
            "The muted text after the title, cut with an ellipsis when long.",
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon before the title.",
        },
        {
          name: "iconTone",
          type: '"default" | "warning"',
          default: '"default"',
          description: "The color of the icon.",
          values: [
            { name: "default", description: "Status and progress." },
            {
              name: "warning",
              description: "Something waits for the person or went wrong.",
            },
          ],
        },
        {
          name: "shine",
          type: "boolean",
          description: "Makes the icon shine while the agent works.",
        },
        {
          name: "count",
          type: "number",
          description:
            "A pill with a number at the end of the header, in place of the chevron.",
        },
        {
          name: "action",
          type: "ReactNode",
          description:
            "A button at the right of the header, outside the toggle, such as leave or dismiss.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The body. With it, the header opens and closes the card; without it, the header only informs.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the body is open, to control it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the body starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the body opens or closes.",
        },
        {
          name: "collapseLabel",
          type: "string",
          description:
            'The name of the row that closes the body. By default, "Recolher" and the `label`.',
        },
      ],
    },
    {
      component: "TasksCard",
      description:
        'The agent\'s tasks: "Tarefas · 2/5 concluídas", running first, then pending, then done. It takes the `StackCard` props except `title`, `summary`, `icon` and `children`.',
      props: [
        {
          name: "tasks",
          type: '{ id: string; label: string; status: "running" | "pending" | "done" }[]',
          required: true,
          description:
            "The tasks. The icon shines while one is `running`, and the list scrolls past 160px.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description: 'The name of the card: "Tarefas da Mídia paga".',
        },
      ],
    },
    {
      component: "PlanModeCard",
      description:
        "Says that plan mode is on. It takes the `StackCard` props except `title` and `icon`.",
      props: [
        {
          name: "onExit",
          type: "() => void",
          description:
            'Adds the "Sair do modo planejamento" button at the end of the card.',
        },
        {
          name: "summary",
          type: "ReactNode",
          default: '"Propõe o plano e espera o seu ok antes de agir"',
          description: "What plan mode means for this agent.",
        },
        {
          name: "label",
          type: "string",
          default: '"Modo planejamento"',
          description: "The name of the card for screen readers.",
        },
      ],
    },
    {
      component: "ModelFallbackCard",
      description:
        "Says that another model answered this request. It takes the `StackCard` props except `label`, `title` and `icon`.",
      props: [
        {
          name: "from",
          type: "string",
          required: true,
          description: 'The model the person picked: "Opus 5.5".',
        },
        {
          name: "to",
          type: "string",
          required: true,
          description: 'The model that answered: "Sonnet 4.6".',
        },
        {
          name: "summary",
          type: "ReactNode",
          description:
            'Replaces "O Opus 5.5 está sobrecarregado, então usei o Sonnet 4.6 neste pedido".',
        },
        {
          name: "onDismiss",
          type: "() => void",
          description: 'Adds the "Dispensar" button; remove the card in it.',
        },
      ],
    },
  ],
  accessibility: [
    'Each card is a region named by its `label`. Folded, the first one adds the rest to its name: "Aprovações pendentes e mais 2 cartões".',
    "The header of the folded stack is a button with `aria-expanded` and `aria-controls` pointing at the hidden cards. Opening the stack moves focus to the header of the first card.",
    "A header with a body is a disclosure button. Opening it moves focus to the collapse row at the end of the body, and that row closes it again.",
    'Task states are read as text, such as "Separar 3 pautas para a semana do Natal, em andamento". A task list that scrolls becomes a focusable region, so the keyboard can scroll it.',
    "`ModelFallbackCard` is a `status` region, read without moving focus.",
    "The body opens without animation when reduced motion is on.",
  ],
}
