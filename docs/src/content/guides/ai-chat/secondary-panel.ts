import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "open-a-tab",
      title: "Opening at the right tab",
      description:
        "A button in the conversation sets the panel's `value` and calls `show()` from `useSidePanel()`, which opens the panel and moves the focus to that tab. Esc inside the panel closes it and returns the focus to the button that opened it.",
    },
    {
      id: "empty-panel",
      title: "Empty, with a toggle of your own",
      description:
        "`SidePanelToggle` works anywhere inside the `SidePanelLayout`, here in a bar of your own and with its own `label`. Without `items`, `SidePanel` shows `title` and the dashed `emptyLabel`. `open` and `onOpenChange` keep the state in the app.",
    },
  ],
  api: [
    {
      component: "SidePanelLayout",
      description:
        "Splits the space between the conversation and the panel, or turns the panel into a drawer; the conversation stays mounted when it switches. Inside it, `useSidePanel()` returns `{ open, setOpen, show, close }`: `show` opens and focuses the selected tab, `close` closes and returns the focus to what opened the panel, or to the toggle. A `ChatScreen` with `panel` mounts it for you.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description: "The conversation, on the left.",
        },
        {
          name: "panel",
          type: "ReactNode",
          description: "The content of the panel, usually a `SidePanel`.",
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
          description: "Whether the panel starts open.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when the panel opens or closes.",
        },
        {
          name: "size",
          type: "number",
          description: "The panel's width beside the conversation, in %.",
        },
        {
          name: "defaultSize",
          type: "number",
          default: "50",
          description: "The starting width, in %.",
        },
        {
          name: "onSizeChange",
          type: "(size: number) => void",
          description: "Called on every frame of a drag and on every key.",
        },
        {
          name: "onSizeCommit",
          type: "(size: number) => void",
          description:
            "Called once, when the drag or the key ends: the moment to save the width.",
        },
        {
          name: "minSize",
          type: "ResizableSize",
          default: '"320px"',
          description:
            'The minimum of each side: a percentage such as `30`, or `"30%"`, `"240px"` or `"16rem"`. The content follows the panel\'s width, and keeps it while the panel opens or closes.',
        },
        {
          name: "presentation",
          type: '"auto" | "inline" | "drawer"',
          default: '"auto"',
          description: "Where the panel shows.",
          values: [
            {
              name: "auto",
              description:
                "Beside the conversation, and a drawer when the window is 767px wide or less.",
            },
            {
              name: "inline",
              description: "Always beside the conversation, resizable.",
            },
            {
              name: "drawer",
              description:
                "Always a drawer from the right, as when the conversation is narrow.",
            },
          ],
        },
      ],
    },
    {
      component: "SidePanel",
      description:
        'The panel\'s content: a tab for each open item and the "Close panel" button. Without items, the empty panel with its title.',
      props: [
        {
          name: "items",
          type: "SidePanelItem[]",
          default: "[]",
          description:
            "What is open, each `{ value, label, icon?, content }`. Empty, the panel shows `title` and `emptyLabel`.",
        },
        {
          name: "value",
          type: "string",
          description: "The selected tab, controlled.",
        },
        {
          name: "defaultValue",
          type: "string",
          description: "The starting tab. Without it, the first item.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          description: "Called when another tab is selected.",
        },
        {
          name: "title",
          type: "string",
          default: '"Side panel"',
          description: "The title of the empty panel.",
        },
        {
          name: "emptyLabel",
          type: "string",
          default: '"Nothing open here"',
          description: "The text in the dashed box of the empty panel.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the root, around the tabs and their content.",
        },
        {
          name: "contentClassName",
          type: "string",
          description:
            "Classes for the box around each item's `content`, merged over its 16px padding and 12px gap: `p-0` lets a log or a table run edge to edge.",
        },
      ],
    },
    {
      component: "SidePanelToggle",
      description:
        "The button that opens and closes the panel; the focus falls back to it when the panel closes and what opened it is gone. The `AgentHeader` renders one by itself inside a `SidePanelLayout`. It takes the props of `IconAction`, such as `side` and `onClick`.",
      props: [
        {
          name: "label",
          type: "string",
          default: '"Side panel"',
          description: "The button's name and tooltip.",
        },
      ],
    },
  ],
  accessibility: [
    'Beside the conversation the panel is an `aside` named "Side panel"; as a drawer it is a dialog with the same name.',
    "`SidePanelToggle` announces `aria-pressed` and points to the panel with `aria-controls` while the panel is on the page.",
    'Esc inside the panel, or its "Close panel" button, closes it and returns the focus to what had it when the panel opened, such as a card\'s button, also when the app opens it through `open`. When that is gone, or the panel opened on load, the focus goes to the toggle.',
    'The resize handle is named "Side panel width" and reads the width, "Panel at 50% of the width". ← and → move it 16px, and Home and End take the panel to its smallest and largest width.',
    "The open items are a tab list named \"Open in the panel\". Each item's box draws its focus ring inside, where the panel's edges can't clip it.",
    "The width changes instantly while dragging and under reduced motion.",
  ],
}
