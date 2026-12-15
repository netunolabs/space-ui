import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "async-search",
      title: "Searching an API",
      description:
        '`onQueryChange` starts your search and `status` tells the menu where it is: `"loading"` dims the list and says "Buscando…", `"error"` offers "Tentar de novo", which calls `onRetry`. Here the connection is down until you retry, so the first search fails. Only the last request writes the results.',
    },
    {
      id: "standalone-input",
      title: "In a field of its own",
      description:
        "Without a `Composer`, `MentionMenuInput` is the textarea the menu suggests into; give it a label of your own. `onSelect` hands you the whole item, so your app keeps the ids, here to notify the people mentioned.",
    },
  ],
  api: [
    {
      component: "MentionMenu",
      description:
        "Watches a field for @, and / when there are `commands`, and opens the suggestions above it. @ searches your `groups`; / lists the `commands` that start a request. Choosing inserts the label as text, followed by a space unless one already follows the caret.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The field: a `Composer` connected through `editor`, or a `MentionMenuInput`.",
        },
        {
          name: "groups",
          type: "MentionGroup[]",
          default: "[]",
          description:
            "Your results for the text after the @, as `{ id, label, items }`. The menu does not filter them.",
        },
        {
          name: "commands",
          type: "MentionItem[]",
          default: "[]",
          description:
            "The commands for /, at the start of the field. The menu filters these itself. Without them, / is plain text and opens nothing.",
        },
        {
          name: "status",
          type: '"idle" | "loading" | "error"',
          default: '"idle"',
          description: "Where your @ search is. The / commands ignore it.",
          values: [
            { name: "idle", description: "Shows `groups`." },
            {
              name: "loading",
              description:
                'Dims the list, or says "Buscando…" when it is empty.',
            },
            {
              name: "error",
              description:
                'Says "Não deu para buscar", with "Tentar de novo" when `onRetry` is set.',
            },
          ],
        },
        {
          name: "hint",
          type: "string",
          default:
            '"Digite para buscar campanhas, posts, arquivos, agentes e pessoas"',
          description:
            "What the menu says for an @ with nothing typed after it.",
        },
        {
          name: "onQueryChange",
          type: "(query: string, details: { trigger: string }) => void",
          description:
            "Runs as the text after the trigger changes. Search here and pass the results to `groups`.",
        },
        {
          name: "onSelect",
          type: "(item: MentionItem, details: TriggerMenuSelectDetails) => void",
          description:
            "Runs with the chosen item, after which its label is in the field. `details.trigger` says whether it came from @ or /.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            'Adds "Tentar de novo" to the error. The menu opens again on the same search.',
        },
        {
          name: "editor",
          type: "TextEditorAdapter",
          description:
            "Connects the menu to a field it does not render, such as the composer's: create it with `textFieldAdapter` in a `useCallback` passed to the composer's `editorRef`.",
        },
        {
          name: "anchor",
          type: "Element | null",
          description:
            "The composer's frame. The menu opens above it, at its width; without it, the menu is 360px wide at the caret.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the menu panel.",
        },
      ],
    },
    {
      component: "MentionMenuInput",
      description:
        "The field the menu suggests into, when there is no `Composer`: a `textarea` that takes the textarea's attributes. It is the `TriggerMenuInput` of ui-sdk, with `data-open` and `data-trigger` while a match is open.",
      props: [
        {
          name: "render",
          type: "ReactElement | ((props, state) => ReactElement)",
          description:
            "Renders another element, such as `<input />` for a single line, which becomes a combobox.",
        },
      ],
    },
    {
      component: "MentionItem",
      description: "One suggestion, in `groups` or `commands`.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "Your id for the item, the one `onSelect` gives back.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The name shown, matched and inserted after the trigger.",
        },
        {
          name: "context",
          type: "string",
          description:
            'Faint text after the name, such as "ativa · R$ 1.200/dia" or a date.',
        },
        {
          name: "kind",
          type: "string",
          description:
            'The type in the row\'s title: "Campanha" makes "Campanha: Natal 2026".',
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon before the name.",
        },
        {
          name: "status",
          type: '"info" | "success" | "warning" | "danger" | "neutral"',
          description:
            "A dot on the corner of the icon, such as a campaign's state.",
        },
        {
          name: "image",
          type: "string",
          description:
            "A thumbnail in place of the icon, for a post or a creative.",
        },
        {
          name: "avatar",
          type: '"agent" | "person"',
          description:
            "An agent's avatar or a person's initials in place of the icon.",
        },
        {
          name: "hue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          description: "The color of that avatar.",
        },
        {
          name: "keywords",
          type: "string[]",
          description: "Other words a command matches with /.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Shows the item at 50% and keeps it from being chosen.",
        },
      ],
    },
  ],
  accessibility: [
    "The focus stays in the field while the arrows move the highlight. A `textarea` stays a textbox and points at the list with `aria-controls` and `aria-activedescendant`.",
    "Enter or Tab insert the highlighted item, Escape closes the menu and keeps the focus in the field, and Control+Space reopens it at a dismissed trigger. Inside a `Composer`, Enter with the menu open inserts and does not send.",
    'A visually hidden status says how many results there are and how to choose, or that the search failed and Enter tries again. "Buscando…", the hint and "Nada encontrado" are spoken by the empty state.',
    '"Tentar de novo" is an option of the list, so the focus never leaves the field to reach it.',
    'An inserted mention is said in a live region, "Inserido: Natal 2026", since screen readers do not read text a script puts in a field.',
    "With reduced motion, the menu appears without its fade and slide.",
  ],
}
