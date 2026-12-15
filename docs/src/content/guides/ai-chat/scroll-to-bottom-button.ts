import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "while-working",
      title: "Working and counting",
      description:
        '`working` makes the arrow shine while the agent writes, and `newCount` adds the count, "1 nova" or "3 novas". `visible={false}` hides the button from the screen, the keyboard and screen readers, so `onClick` moves the focus to the conversation first. Its parent is `relative`: the button floats 16px above the parent\'s bottom edge.',
    },
    {
      id: "replies-only",
      title: "Counting only the replies",
      description:
        "Inside a `ConversationColumn` you don't render the button: the column passes `visible`, `working` and `newCount` to it, and by default counts every row that arrives below. Here `newCount` counts only the replies, not the work rows. Scroll up and bring a variation.",
    },
  ],
  api: [
    {
      component: "ScrollToBottom",
      description:
        "A round raised button that floats centered at the bottom of its `relative` parent. It takes the props of `Button`, such as `onClick`, except `children`, `aria-label`, `size` and `variant`.",
      props: [
        {
          name: "visible",
          type: "boolean",
          default: "true",
          description:
            "Shows the button. Pass `false` while the conversation is at the end.",
        },
        {
          name: "working",
          type: "boolean",
          default: "false",
          description: "The agent is working: the arrow shines.",
        },
        {
          name: "newCount",
          type: "number",
          default: "0",
          description:
            "How many rows arrived below since the person scrolled up. Above zero, the button widens to show it.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a button named "Ir para a mensagem mais recente", with the count in the name when there is one: "Ir para a mensagem mais recente, 2 novas". The visible count is `aria-hidden`.',
    "Hidden, it is `invisible` and ignores the pointer, so it also leaves the Tab order and the accessibility tree.",
    "The slide in and the shine of `working` stop under reduced motion.",
    "Where the focus goes is up to `onClick`. The `ConversationColumn` focuses the log when it scrolls back, so the person continues reading from the end.",
  ],
}
