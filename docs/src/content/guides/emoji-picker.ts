import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "page-icon",
      title: "The icon of a page",
      description:
        'The trigger can be any button. Here it is an `IconTile` with the current emoji, and the grid opens below it with `side="bottom"` in rows of three.',
    },
  ],
  api: [
    {
      component: "EmojiPicker",
      description:
        "A button that opens a short grid of emojis. The app chooses which ones: it is not the whole emoji set.",
      attributes: false,
      props: [
        {
          name: "emojis",
          type: "EmojiOption[]",
          required: true,
          description:
            "What the grid offers, as `{ emoji, name }`. The `name` is the button's name and its tooltip.",
        },
        {
          name: "onSelect",
          type: "(emoji: string) => void",
          required: true,
          description: "Runs with the emoji picked, and the grid closes.",
        },
        {
          name: "children",
          type: "ReactElement",
          required: true,
          description: "The button that opens the grid. It must take a ref.",
        },
        {
          name: "columns",
          type: "number",
          default: "6",
          description:
            "How many emojis in a row. The up and down keys follow it.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the grid is open, to control it.",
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
          description: "Runs when the grid opens or closes.",
        },
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"top"',
          description: "Which side of the button it opens on.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          description: "How it lines up with the button along that side.",
        },
      ],
    },
  ],
  accessibility: [
    "The grid is one stop in the Tab order. The arrow keys move between the emojis, Home and End go to the first and the last, and Enter picks.",
    "Escape closes the grid and the focus returns to the button.",
    "Each emoji is a button named by its `name`, so write it in the language of the app. The grid's own name comes from `emojiPickerText`.",
    "Give the button that opens it a name: an icon alone has none.",
  ],
}
