import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "daily-limit",
      title: "The confirmation before acting alone",
      description:
        'Without your own texts, the confirmation is written from `agentName` and `dailyLimit`: "Deixar a Mídia paga agir sem perguntar?" and "até R$ 300,00 por dia". `onValueChange` runs only once the person confirms; "Cancelar" keeps the level it had.',
    },
    {
      id: "plan-mode",
      title: "Locked by plan mode",
      description:
        '`planning` swaps the picker for "Planejando" with a lock, and the tooltip says how to leave. The level picked before comes back when planning ends. Here "Planejar primeiro" toggles plan mode, and the `PlanModeCard` above turns it off and hands focus to that toggle, since the card leaves.',
    },
    {
      id: "no-permission",
      title: "Without permission",
      description:
        "`disabledReason` disables the picker and puts the reason in a tooltip, for someone who can see the level but not change it. Switch to the admin view to open the menu.",
    },
  ],
  api: [
    {
      component: "AutonomyPicker",
      description:
        "A 24px menu button for the right side of the `ComposerFooter`. Choosing to act alone asks for confirmation first.",
      props: [
        {
          name: "value",
          type: '"ask" | "reply" | "solo"',
          description: "The current level, to control it with `onValueChange`.",
          values: [
            {
              name: "ask",
              description:
                "Asks before publishing, replying or spending. The safe default.",
            },
            {
              name: "reply",
              description:
                "Replies to comments alone; publishing and spending still wait for approval.",
            },
            {
              name: "solo",
              description:
                "Publishes and adjusts the budget up to the limit without asking. The trigger turns amber with a warning icon.",
            },
          ],
        },
        {
          name: "defaultValue",
          type: '"ask" | "reply" | "solo"',
          default: '"ask"',
          description: "The level it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: AutonomyLevel) => void",
          description:
            'Runs with the new level. For `"solo"`, only after the confirmation.',
        },
        {
          name: "agentName",
          type: "string",
          default: '"o agente"',
          description:
            'The agent with the article, in the confirmation title: "a Mídia paga".',
        },
        {
          name: "dailyLimit",
          type: "number",
          description:
            'How much it can spend per day without asking, in reais. Without it, the confirmation says "até o limite".',
        },
        {
          name: "planning",
          type: "boolean",
          description:
            'Locks the picker in "Planejando" while plan mode is on.',
        },
        {
          name: "disabledReason",
          type: "string",
          description:
            "Disables the picker and says why in its tooltip, such as a missing permission.",
        },
        {
          name: "confirmTitle",
          type: "string",
          description:
            "Replaces the confirmation title, to match the gender of the agent's name or your tone.",
        },
        {
          name: "confirmDescription",
          type: "string",
          description:
            "Replaces the confirmation text, to say what this agent does alone.",
        },
        {
          name: "confirmLabel",
          type: "string",
          default: '"Deixar agir sem perguntar"',
          description: "The confirm button.",
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"auto"',
          description:
            "How the menu opens: `auto` is a sheet on small touch screens and a popover elsewhere.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the trigger.",
        },
        {
          name: "contentClassName",
          type: "string",
          description:
            "Classes for the menu or the sheet, such as its width inside a phone frame.",
        },
      ],
    },
  ],
  accessibility: [
    'The trigger is a menu button named after the level, such as "Autonomia: pede aprovação", even when the footer only has room for the icon.',
    'The menu takes its name from the trigger and groups the levels under "O que o agente pode fazer sozinho", as radio items with a line on what each allows. Arrows move, Enter picks and focus returns to the trigger.',
    'Choosing "Age sozinho" opens an alert dialog with focus on "Cancelar", so Enter never grants it by accident.',
    "Acting alone is not shown by color alone: the label changes and the icon becomes a warning triangle.",
    "Locked by `planning` or by `disabledReason`, the trigger stays focusable with `aria-disabled`, so the tooltip with the reason shows on focus as well as on hover.",
  ],
}
