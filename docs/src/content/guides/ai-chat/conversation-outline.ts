import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "follow-current",
      title: "Showing the request in view",
      description:
        "With `currentId` and `onCurrentChange` the app knows which request is in view, here to show it in the top bar. Scroll the conversation, or open the rail and pick a request. `minWidth` comes down to fit this page; in the product, keep the default.",
    },
    {
      id: "load-earlier",
      title: "Requests that are not loaded yet",
      description:
        "`getMessage` finds the messages in the app's own map instead of by `id` in the document. The first two requests are not loaded: picking one calls `onMissing`, which loads them and jumps to the message, in place of the default toast. The button at the top of the conversation loads them the same way.",
    },
  ],
  api: [
    {
      component: "ConversationOutline",
      description:
        'A rail of ticks, one per request, at the top right of the conversation. Hovering or pressing it opens the list of requests and replies, and picking one scrolls the conversation to it. Place it in the conversation area, which must be `relative`, and leave room for it with `listClassName="pr-10"` on the `ConversationColumn`.',
      props: [
        {
          name: "items",
          type: "OutlineItem[]",
          required: true,
          description:
            "One entry per request, in the order of the conversation (see `OutlineItem` below).",
        },
        {
          name: "currentId",
          type: "string",
          description:
            "The marked request, controlled; pair it with `onCurrentChange`. Uncontrolled, the mark follows the first request in view. After a jump, it stays on the picked item, even with another request in view, until the person scrolls the conversation again.",
        },
        {
          name: "defaultCurrentId",
          type: "string",
          default: "the first item",
          description: "The request marked before the conversation scrolls.",
        },
        {
          name: "onCurrentChange",
          type: "(id: string) => void",
          description:
            "Called when another request comes into view, and after a jump. Right after a jump, requests that come into view do not call it until the person scrolls.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the list is open, controlled.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the list starts open.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when the list opens or closes.",
        },
        {
          name: "defaultTab",
          type: '"requests" | "replies"',
          default: '"requests"',
          description: "The tab the list opens on.",
          values: [
            {
              name: "requests",
              description:
                '"Seus pedidos": what the person asked. Picking one jumps to the request.',
            },
            {
              name: "replies",
              description:
                '"Respostas": what the agent answered, for coming back to a result. Items without `reply` stay out.',
            },
          ],
        },
        {
          name: "minItems",
          type: "number",
          default: "3",
          description:
            "With fewer requests than this, the rail does not show: a short conversation needs no map.",
        },
        {
          name: "minWidth",
          type: "number",
          default: "896",
          description:
            "The narrowest conversation area, in px, that shows the rail. It measures the element the outline is placed in.",
        },
        {
          name: "getMessage",
          type: "(id: string) => HTMLElement | null",
          default: "document.getElementById",
          description:
            "Finds a message for the jump and for the mark that follows the scroll. Use it when the messages have no `id` in the document, or when two conversations on the page could repeat one.",
        },
        {
          name: "onNavigate",
          type: "(id: string) => void",
          description:
            "Called after a jump with the id of the message it landed on: the request's `id`, or the `replyId` from the replies tab.",
        },
        {
          name: "onMissing",
          type: "(id: string) => void",
          description:
            'Called when `getMessage` finds nothing, in place of the "Mensagem não encontrada" toast. The list closes either way.',
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the rail.",
        },
      ],
    },
    {
      component: "OutlineItem",
      description: "Each item of `items`: one request and its reply.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description:
            "The id of the request's message, where the jump lands from the requests tab.",
        },
        {
          name: "request",
          type: "string",
          required: true,
          description:
            'The request\'s line in "Seus pedidos", cut at two lines.',
        },
        {
          name: "replyId",
          type: "string",
          description:
            "The id of the reply's message. Without it, the replies tab jumps to the request.",
        },
        {
          name: "reply",
          type: "string",
          description:
            'The reply\'s line in "Respostas". An item without it stays out of that tab.',
        },
      ],
    },
  ],
  accessibility: [
    'The rail is a button named "Sumário da conversa" with `aria-expanded`, and the list opens in a dialog with the same name. Hovering opens it, Enter or Space opens it from the keyboard, and Esc closes it and returns the focus to the rail.',
    'The tabs "Seus pedidos" and "Respostas" are buttons with `aria-pressed`, and the list below is an `ol` named after the tab. ↑ and ↓ move between the items, wrapping at the ends.',
    "The request in view, or the one just picked until the person scrolls, has `aria-current` in the list. The longer tick on the rail repeats it for the eye, and the ticks themselves are not read.",
    "Picking an item scrolls its message to 16px from the top and puts the focus on it, so reading continues from there. The message takes the focus only while it has it: the temporary `tabindex` goes away on blur.",
    "With reduced motion, the jump is instant and the message does not flash; the focus alone marks where it landed.",
    'When the message is not found, the "Mensagem não encontrada" toast says so and the focus returns to the rail.',
  ],
}
