import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "open-the-replies",
      title: "Opening the replies",
      description:
        "It takes the props of a button. When the replies open in the same place, set `aria-expanded`; in a side panel, open the panel on click.",
    },
  ],
  api: [
    {
      component: "ReplySummary",
      description:
        "One line below a message, with who replied and how many times. It is a button that opens the replies.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: 'The count in words, such as "3 replies".',
        },
        {
          name: "avatars",
          type: "ReactNode",
          description: "Who replied, at 20px. Up to three or four.",
        },
        {
          name: "detail",
          type: "ReactNode",
          description:
            "After the count, fainter, such as when the last one arrived. It is cut first when space runs out.",
        },
        {
          name: "onClick",
          type: "(event) => void",
          description: "Opens the replies.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the button.",
        },
      ],
    },
  ],
  accessibility: [
    "The button is named by its text, the count and the detail. The avatars are hidden from screen readers.",
    "When the replies open in the same place, `aria-expanded` says whether they are open.",
  ],
}
