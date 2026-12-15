import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "loading-and-error",
      title: "Loading and failing to load",
      description:
        '`status` follows your request for the list. While it is `"loading"`, `valueLabel` keeps the current model\'s name on the trigger. Here the first request fails: the trigger turns red, and "Tentar de novo" inside calls `onRetry`.',
    },
    {
      id: "search-and-plan",
      title: "A long list, with a model out of the plan",
      description:
        "With more than 6 `models`, a search field shows up; it ignores accents and leaves `moreModels` out. `disabledReason` keeps a model in the list but blocked, with the reason in its tooltip. Outside a composer, the picker works the same, here in a settings row.",
    },
    {
      id: "phone-sheet",
      title: "On a phone",
      description:
        '`touch` makes the trigger 36px with 14px text, and `presentation="sheet"` opens the list from the bottom of the screen. In a composer this narrow the effort leaves the trigger, whose name still says it. Here the effort is controlled with `effort` and `onEffortChange`.',
    },
  ],
  api: [
    {
      component: "ModelPicker",
      description:
        'A trigger that reads "Opus 5.5 · Médio" and opens the list of models with the reasoning effort under it. Picking a model closes it; changing the effort does not.',
      props: [
        {
          name: "models",
          type: "ModelOption[]",
          required: true,
          description:
            "The main list. Without a `value`, the first one is the current model.",
        },
        {
          name: "moreModels",
          type: "ModelOption[]",
          default: "[]",
          description:
            'Older or comparison models, in a "Mais modelos" list that opens to the side.',
        },
        {
          name: "value",
          type: "string",
          description: "The current model's `value`, controlled.",
        },
        {
          name: "defaultValue",
          type: "string",
          description: "The starting model, uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          description: "Runs when the person picks a model.",
        },
        {
          name: "valueLabel",
          type: "string",
          description:
            'The current model\'s name while `models` has not arrived. Without it, the trigger reads "Modelo".',
        },
        {
          name: "effort",
          type: '"fast" | "medium" | "deep"',
          description: "The reasoning effort, controlled.",
          values: [
            { name: "fast", description: "Rápido: short answers and triage." },
            { name: "medium", description: "Médio: the default." },
            {
              name: "deep",
              description: "Profundo: plans, reports and long texts.",
            },
          ],
        },
        {
          name: "defaultEffort",
          type: '"fast" | "medium" | "deep"',
          default: '"medium"',
          description: "The starting effort, uncontrolled.",
        },
        {
          name: "onEffortChange",
          type: "(effort: ModelEffort) => void",
          description:
            "Runs when the effort changes, in the panel or with ← and → on the trigger.",
        },
        {
          name: "status",
          type: '"ready" | "loading" | "error"',
          default: '"ready"',
          description: "Where the list of models is.",
          values: [
            { name: "ready", description: "The list is in `models`." },
            {
              name: "loading",
              description:
                "Skeleton rows in place of the list; the effort can already change.",
            },
            {
              name: "error",
              description:
                'The trigger reads "Modelos indisponíveis" in red, and the panel offers `onRetry` and `errorDetails`.',
            },
          ],
        },
        {
          name: "errorDetails",
          type: "ReactNode",
          description:
            'What went wrong, folded under "Detalhes" in the error panel.',
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            'Adds "Tentar de novo" to the error panel. The focus follows the retry: the panel while loading, then the current model or a new "Tentar de novo".',
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the panel is open, controlled.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the panel starts open, uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the panel opens or closes.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Shows the model and the effort as plain text that does not open, such as while a sent message is edited.",
        },
        {
          name: "showEffort",
          type: "boolean",
          description:
            "The effort leaves the trigger when the composer is 480px wide or less. `true` keeps it, `false` always hides it.",
        },
        {
          name: "touch",
          type: "boolean",
          description: "Phone layout: a 36px trigger with 14px text.",
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"popover"',
          description: "How the panel opens.",
          values: [
            {
              name: "popover",
              description: "Next to the trigger, above it when there is room.",
            },
            {
              name: "sheet",
              description:
                'From the bottom of the screen, with "Modelo" as its title and 44px rows.',
            },
            {
              name: "auto",
              description: "A sheet on small touch screens, else a popover.",
            },
          ],
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the trigger, or for the text with `readOnly`.",
        },
      ],
    },
    {
      component: "ModelOption",
      description: "One model in `models` or `moreModels`.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "The id your app sends with the request.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "What the trigger and the list show, and what the search matches.",
        },
        {
          name: "description",
          type: "string",
          description: "A line under the name, about when to use the model.",
        },
        {
          name: "disabledReason",
          type: "string",
          description:
            'Blocks the model and says why in its tooltip, such as "Disponível no plano Pro".',
        },
      ],
    },
  ],
  accessibility: [
    'The trigger is a button named with the model and the effort: "Modelo e raciocínio: Opus 5.5, médio", or "modelos indisponíveis" after an error.',
    "← and → on the closed trigger change the effort without opening. Each pick and effort change is said in a polite live region.",
    'The panel is a dialog named "Modelo e raciocínio". It opens with the focus on the current model, or on the search field when there is one; the arrows move through the "Modelo" listbox and Enter picks. The effort is a radio group, "Raciocínio".',
    "Escape closes the panel and gives the focus back to the trigger.",
    "A model with `disabledReason` stays in the list at 50% opacity and the arrows skip it. Its option carries the reason for screen readers, and pointing at it shows the reason.",
    'The search field, "Buscar modelo", says how many models it found; Enter picks the first one without sending the composer\'s draft, and ↓ moves into the list.',
    'While loading, the list is a status named "Carregando modelos". `readOnly` renders plain text, out of the Tab order.',
    'After "Tentar de novo", the focus waits on the panel while the list loads, then moves to the current model; if the request fails again, it goes back to "Tentar de novo". If the person already moved on, to the reasoning control or out of the panel, the focus stays there.',
  ],
}
