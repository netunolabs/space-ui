import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "profile",
      title: "A person or an agent",
      description:
        "`DetailProfile` centers a large face with the name, the role and the buttons. The sections below say the rest.",
    },
    {
      id: "replies",
      title: "A list that follows the end",
      description:
        "With `follow`, the panel opens at the last item and stays there as others arrive, unless the person scrolls up. `footer` stays at the bottom, for the composer.",
    },
  ],
  api: [
    {
      component: "DetailPanel",
      description:
        "The content of a side panel about one thing: a title, a scroll area and an optional footer. In a `SidePanelLayout`, pass it as `panel`.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "What the panel is about. It names the scroll area.",
        },
        {
          name: "actions",
          type: "ReactNode",
          description:
            "Beside the close button, such as a link to the full page.",
        },
        {
          name: "footer",
          type: "ReactNode",
          description: "Stays at the bottom, below the scroll.",
        },
        {
          name: "follow",
          type: "boolean",
          description:
            "The scroll starts at the end and stays there as content arrives.",
        },
        {
          name: "onClose",
          type: "() => void",
          description:
            "Runs on the close button. Without it, the button closes the surrounding `SidePanelLayout`; with neither, there is no button.",
        },
      ],
    },
    {
      component: "DetailProfile",
      description: "Who or what the panel is about, centered at its top.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The name.",
        },
        {
          name: "media",
          type: "ReactNode",
          description: "A large face or avatar.",
        },
        {
          name: "detail",
          type: "ReactNode",
          description: "Below the name, such as the role.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "Below the text, such as buttons.",
        },
      ],
    },
    {
      component: "DetailSection",
      description:
        "A part of the panel, with a line above it from the second one on.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          description: "The heading of the section.",
        },
        {
          name: "end",
          type: "ReactNode",
          description:
            "At the end of the title's line, such as a count or a button.",
        },
      ],
    },
    {
      component: "DetailRow",
      description: "One line of a section: a person, an agent or a file.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The name.",
        },
        {
          name: "media",
          type: "ReactNode",
          description: "An avatar, a face or an icon.",
        },
        {
          name: "note",
          type: "ReactNode",
          description: 'After the name, fainter, such as "(you)".',
        },
        { name: "detail", type: "ReactNode", description: "The second line." },
        {
          name: "end",
          type: "ReactNode",
          description: "On the right, such as a status or a button.",
        },
      ],
    },
  ],
  accessibility: [
    "The scroll area is a region named by the title, and it takes the focus, so the arrow keys scroll it.",
    "The title is a level 2 heading and the sections are level 3.",
    'The close button says "Close panel", from `sidePanelText`.',
  ],
}
