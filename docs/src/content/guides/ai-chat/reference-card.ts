import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "with-a-button",
      title: "With a button",
      description:
        "`action` puts a button on the right, and then only that button acts. `media` takes the place of the boxed icon, here an `IconTile`.",
    },
  ],
  api: [
    {
      component: "ReferenceCard",
      description:
        "A card for something from another screen, inside the conversation: a file, a task, a group of posts.",
      attributes: false,
      props: [
        {
          name: "title",
          type: "string",
          required: true,
          description: "The name of the item.",
        },
        {
          name: "detail",
          type: "ReactNode",
          description: "Where the item is, or what is in it.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description: "An icon, in a gray 32px box.",
        },
        {
          name: "media",
          type: "ReactNode",
          description:
            "In place of the boxed icon: a thumbnail, an `IconTile` or a face.",
        },
        {
          name: "status",
          type: "ReactNode",
          description:
            "What happens with the item now, such as a `StatusLabel`.",
        },
        {
          name: "action",
          type: "ReactNode",
          description:
            "A button on the right. With it, `onOpen` has no effect.",
        },
        {
          name: "onOpen",
          type: "() => void",
          description: "Makes the whole card a button that runs this.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the card, such as its width.",
        },
      ],
    },
  ],
  accessibility: [
    "With `onOpen`, the card is one button named by the title, the detail and the status.",
    "With `action`, the card is not a button, so there is never one control inside another. Name the button by what it does.",
    "The boxed icon is hidden from screen readers.",
  ],
}
