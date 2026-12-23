import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "action-from-query",
      title: "An action from what was typed",
      description:
        "The query in an item's `keywords` keeps it in view whatever the person types. Here the last group offers to create a conversation with that name.",
    },
    {
      id: "shortcut",
      title: "A keyboard shortcut",
      description:
        "The palette is controlled, so the shortcut lives in your app. Say it on the button too, for whoever does not know it.",
    },
  ],
  api: [
    {
      component: "CommandPalette",
      description:
        "A dialog with a search field over grouped items. The person types, moves with the arrows and picks with Enter.",
      attributes: false,
      props: [
        {
          name: "open",
          type: "boolean",
          required: true,
          description: "Whether the palette is open.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          required: true,
          description: "Runs when it opens or closes.",
        },
        {
          name: "groups",
          type: "CommandPaletteGroup[]",
          required: true,
          description:
            "What it searches, as `{ id, label, items }`. An item is `{ value, label, hint, icon, keywords, disabled }`; only `value` and `label` are required. A group with no `label` has no title.",
        },
        {
          name: "onSelect",
          type: "(value: string) => void",
          required: true,
          description: "Runs with the `value` of the item picked.",
        },
        {
          name: "closeOnSelect",
          type: "boolean",
          default: "true",
          description:
            "`false` keeps it open after a choice, for one that leads to another step.",
        },
        {
          name: "title",
          type: "string",
          default: '"Search"',
          description: "Names the dialog and the field.",
        },
        {
          name: "placeholder",
          type: "string",
          description: "The text of the empty field. Without it, the `title`.",
        },
        {
          name: "query",
          type: "string",
          description: "What is in the field, to control it.",
        },
        {
          name: "onQueryChange",
          type: "(query: string) => void",
          description: "Runs as the person types.",
        },
        {
          name: "filter",
          type: '"contains" | "fuzzy" | false',
          default: '"contains"',
          description: "How the items match the query.",
          values: [
            {
              name: "contains",
              description:
                "The label or a keyword contains the query, ignoring case and accents.",
            },
            {
              name: "fuzzy",
              description: "The letters of the query appear in order.",
            },
            {
              name: "false",
              description:
                "No filter, for `groups` that already come filtered, such as from a server.",
            },
          ],
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the dialog.",
        },
      ],
    },
  ],
  accessibility: [
    "It is a modal dialog: the focus starts in the field, stays inside and returns to where it was on close.",
    "The focus stays in the field while the arrows move the highlighted item, which screen readers announce. Enter picks it and Escape closes.",
    "Icons in the items are decoration: the `label` says what each one is.",
  ],
}
