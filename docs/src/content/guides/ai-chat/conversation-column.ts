import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "follow-replies",
      title: "Following the reply",
      description:
        'Pinned to the end, the column follows each new part. Scroll up and it lets go: `onPinnedChange` reports it, the button at the bottom counts what arrives below ("1 nova") and its arrow shines while `working`. The button, or End with the focus in the conversation, pins it again.',
    },
    {
      id: "load-older",
      title: "Loading older messages",
      description:
        "`hasOlder` reserves a line at the top, and `onLoadOlder` runs when the person scrolls near it. While `loadingOlder` the line spins, and the older days come in above without moving the messages in view. Scroll up to load them, fifteen days at a time.",
    },
    {
      id: "restore-position",
      title: "Coming back where the person left",
      description:
        "`onScrollSettle` runs when the person stops scrolling, with `{ scrollTop, pinned }`. Keep it per conversation and pass it back as `initialScroll`; a conversation left at the end opens at the end. Scroll one, switch to the other and back.",
    },
  ],
  api: [
    {
      component: "ConversationColumn",
      description:
        "The scrolling conversation: a 760px column centered in the space it gets, with the scroll-to-bottom button built in. Inside a `ChatScreen`, Alt + End brings it back to the end.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The name of the log for screen readers, such as "Conversa com Mídia paga".',
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The rows. Each row is a direct child: the landing, the anchoring and the new count look only at direct children.",
        },
        {
          name: "initialScroll",
          type: '"end" | "top" | "anchor" | number',
          default: '"end"',
          description:
            "Where the column lands on mount, or when the first rows arrive before any gesture. A number is a saved `scrollTop`.",
          values: [
            { name: "end", description: "The latest message." },
            {
              name: "top",
              description:
                "The beginning, for a conversation read from the start.",
            },
            {
              name: "anchor",
              description:
                "The row marked as anchor, such as `NewMessagesDivider anchor`, 16px below the top; the end when there is none.",
            },
          ],
        },
        {
          name: "working",
          type: "boolean",
          default: "false",
          description:
            "The agent is writing: the arrow of the scroll-to-bottom button shines.",
        },
        {
          name: "newCount",
          type: "number",
          description:
            "The count on the button. Without it, the column counts the rows appended while it is released.",
        },
        {
          name: "hasOlder",
          type: "boolean",
          default: "false",
          description:
            "There are older messages: reserves the line at the top where the loading shows, so it does not push the conversation.",
        },
        {
          name: "loadingOlder",
          type: "boolean",
          default: "false",
          description: "Older messages are loading: the line shows a spinner.",
        },
        {
          name: "onLoadOlder",
          type: "() => void",
          description:
            "Called when the person scrolls within max(600px, 3 view heights) of the top, while `hasOlder` and not `loadingOlder`. Once per page: it is not called again until older messages arrive above the ones in view, or `loadingOlder` goes back to false.",
        },
        {
          name: "olderLabel",
          type: "string",
          default: '"Carregando mensagens anteriores"',
          description: "What screen readers hear while older messages load.",
        },
        {
          name: "onPinnedChange",
          type: "(pinned: boolean) => void",
          description:
            "Called when the column lets go of the end or is pinned to it again.",
        },
        {
          name: "onScrollSettle",
          type: "(position: ScrollPosition) => void",
          description:
            "The person stopped scrolling (600ms after the last move) or came back to the end with the button, End or Alt + End. Scrolls made by code do not call it.",
        },
        {
          name: "apiRef",
          type: "Ref<ConversationColumnApi>",
          description:
            "`{ scrollToBottom(options?) }`: back to the end, pinned again. It focuses the log; after sending a message, call `scrollToBottom({ focus: false })` so the focus stays in the composer.",
        },
        {
          name: "viewportClassName",
          type: "string",
          description: "Classes for the scrolling element, the log.",
        },
        {
          name: "listClassName",
          type: "string",
          description:
            "Classes for the 760px list, such as `pr-10` to leave room for the `ConversationOutline` rail.",
        },
      ],
    },
  ],
  accessibility: [
    'The scrolling area is a `log` named by `label`, with `aria-live="off"`, so text that streams in is not read out piece by piece.',
    "The log is in the Tab order, so Page Up, Page Down, Home and End scroll it from the keyboard; End also pins it back to the end.",
    "Coming back to the end, by the button, End or `scrollToBottom()`, moves the focus to the log, unless the call passes `{ focus: false }`; the scroll is instant under reduced motion.",
    "The loading line at the top is a `status`, with `olderLabel` as hidden text while older messages load.",
    "A row opened or closed by the person keeps its place, so the content does not jump under the pointer or the focus.",
  ],
}
