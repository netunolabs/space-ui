import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "open-at-divider",
      title: "Opening at the divider",
      description:
        '`findNewMessagesCutoff` finds the first message from the agent after `lastSeenAt`. With `anchor` on the divider and `initialScroll="anchor"` on the column, the conversation opens with "Novas" 16px below the top and yesterday\'s messages above. Scroll, then open it again.',
    },
    {
      id: "frozen-cutoff",
      title: "Arrivals don't move it",
      description:
        "`useNewMessagesCutoff` decides once per visit: updates that arrive while the person reads land below the divider without moving it. Leaving and coming back remounts the list with a new `lastSeenAt`, and with nothing new there is no divider.",
    },
  ],
  api: [
    {
      component: "NewMessagesDivider",
      description:
        'A line with "Novas" before the first item the person has not seen. Render it as a direct child of the `ConversationColumn`, right before that item.',
      props: [
        {
          name: "label",
          type: "string",
          default: '"Novas"',
          description: "The visible word, in uppercase.",
        },
        {
          name: "announcement",
          type: "string",
          default: '"Mensagens novas"',
          description: "The name screen readers hear.",
        },
        {
          name: "anchor",
          type: "boolean",
          default: "false",
          description:
            'The conversation opens here. In a `ConversationColumn` with `initialScroll="anchor"` the column lands on it; in any other scroller, the divider scrolls itself into place and holds there until the person scrolls.',
        },
        {
          name: "anchorOffset",
          type: "number",
          default: "16",
          description:
            "How far below the top of the scroller the divider lands, in px, outside a `ConversationColumn`.",
        },
      ],
    },
    {
      component: "useNewMessagesCutoff",
      description:
        "A hook: `useNewMessagesCutoff(items, options)` returns the `id` of the item the divider goes before, or `null`. It decides on the first render with items and keeps the answer for the whole visit.",
      props: [
        {
          name: "items",
          type: "readonly CutoffItem[]",
          required: true,
          description:
            "The loaded messages in conversation order, each `{ id, createdAt, own? }`. The person's own messages (`own`) never start the new ones.",
        },
        {
          name: "lastSeenAt",
          type: "string | number | Date",
          description:
            "When the person last saw the conversation. Without it, nothing is new.",
        },
        {
          name: "hasOlder",
          type: "boolean",
          default: "false",
          description:
            "Older pages are not loaded yet. If the first new item is the first one loaded, the real cutoff may be above, so there is no divider.",
        },
        {
          name: "conversationId",
          type: "string",
          description:
            "The open conversation: when it changes, the cutoff is decided again.",
        },
      ],
    },
    {
      component: "findNewMessagesCutoff",
      description:
        "The same rule without the freezing, as a plain function: `findNewMessagesCutoff(items, { lastSeenAt, hasOlder })`. Use it on the server or when the list is fixed.",
      props: [
        {
          name: "items",
          type: "readonly CutoffItem[]",
          required: true,
          description: "The loaded messages, as in the hook.",
        },
        {
          name: "lastSeenAt",
          type: "string | number | Date",
          description: "When the person last saw the conversation.",
        },
        {
          name: "hasOlder",
          type: "boolean",
          default: "false",
          description: "Older pages are not loaded yet.",
        },
      ],
    },
  ],
  accessibility: [
    'The divider is a `separator` named by `announcement`, "Mensagens novas"; the visible word and the line are `aria-hidden`.',
    "The cutoff holds still for the whole visit, so messages that arrive while the person reads do not shift what is above or below it.",
    "Outside a `ConversationColumn`, an `anchor` divider lets go of the scroll as soon as the person scrolls, touches, clicks or presses a key.",
    "The word uses `--status-info-text`, the blue made for text, and the line is `--status-info` at 50%.",
  ],
}
