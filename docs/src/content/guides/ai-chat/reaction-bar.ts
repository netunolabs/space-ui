import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "with-a-picker",
      title: "Adding another one",
      description:
        "An `EmojiPicker` as a child adds a button after the reactions. The app adds the emoji to `items`, or takes it out when the count gets to zero.",
    },
  ],
  api: [
    {
      component: "ReactionBar",
      description:
        "A row of buttons, one per emoji, with how many people reacted.",
      props: [
        {
          name: "items",
          type: "Reaction[]",
          required: true,
          description:
            "The reactions, as `{ emoji, count, mine }`. One per emoji. `mine` marks the ones the person gave.",
        },
        {
          name: "onToggle",
          type: "(emoji: string) => void",
          required: true,
          description:
            "Runs on a click: the person adds their reaction or takes it back. The app changes `items`.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "After the reactions, such as the button of an `EmojiPicker`.",
        },
      ],
    },
  ],
  accessibility: [
    'The bar is a group named "Reactions", and each button says the emoji and the count: "👍, 3 reactions". Both come from `reactionBarText`.',
    "`aria-pressed` tells whether the person already reacted, so the darker background is not the only sign.",
  ],
}
