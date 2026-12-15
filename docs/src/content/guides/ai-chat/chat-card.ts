import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "attention",
      title: "A card that needs an answer",
      description:
        '`variant="attention"` swaps the header icon for an amber dot with a halo. Press publish: the first try fails, `attentionTone="danger"` turns the dot red and a polite live region reads the error. The retry works: the card goes back to `default` with its icon, the same region confirms it, and Recomeçar brings the request back.',
    },
    {
      id: "above-composer",
      title: "Above the composer",
      description:
        '`variant="raised"` lifts the card off the conversation, for what sits on top of the composer. `leading` puts the agent\'s avatar where the icon goes, and `ChatCardActions` pushes the button that opens the plan to the right.',
    },
  ],
  api: [
    {
      component: "ChatCard",
      description:
        "The frame: a `div` with a ring and a line between its parts. Put `ChatCardHeader`, `ChatCardBody` and `ChatCardFooter` inside, in that order, or only the ones you need.",
      props: [
        {
          name: "variant",
          type: '"default" | "raised" | "attention"',
          default: '"default"',
          description: "The surface and the start of the header.",
          values: [
            {
              name: "default",
              description:
                "On the background, for content inside the conversation.",
            },
            {
              name: "raised",
              description:
                "On the raised surface, for a card above the composer.",
            },
            {
              name: "attention",
              description:
                "Raised, with a dot and a halo in place of the header icon, for what waits for the person.",
            },
          ],
        },
        {
          name: "attentionTone",
          type: '"warning" | "danger"',
          default: '"warning"',
          description: "The color of the `attention` dot.",
          values: [
            { name: "warning", description: "Amber, for a request." },
            { name: "danger", description: "Red, for an error." },
          ],
        },
        {
          name: "overflow",
          type: '"hidden" | "visible"',
          default: '"hidden"',
          description:
            "`visible` lets something anchored to the body go past the edges, such as a floating bar. Then keep any background of the content inside the rounded corners yourself.",
        },
      ],
    },
    {
      component: "ChatCardHeader",
      description:
        "The row at the top, at least 40px tall. Its start is `leading`, the dot of `attention` or `icon`, in that order of priority.",
      props: [
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon before the title, in the text color.",
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "Something other than an icon at the start, such as an agent's avatar, initials or a clock. It wins over `icon` and the `attention` dot.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "`ChatCardTitle`, then `ChatCardMeta` and `ChatCardActions` if you need them.",
        },
      ],
    },
    {
      component: "ChatCardTitle",
      description:
        "The title, in medium weight, cut with an ellipsis when it does not fit. It is a `div`: put a heading inside when the card should show up in the page outline.",
      props: [],
    },
    {
      component: "ChatCardMeta",
      description:
        "Small, faint text after the title, such as the source and the period. It does not wrap and keeps the digits aligned.",
      props: [],
    },
    {
      component: "ChatCardActions",
      description:
        "Pushes its buttons to the right, in the header or in a footer.",
      props: [],
    },
    {
      component: "ChatCardBody",
      description: "The content, with 12px of padding.",
      props: [],
    },
    {
      component: "ChatCardFooter",
      description: "The row at the bottom.",
      props: [
        {
          name: "variant",
          type: '"bar" | "inline"',
          default: '"bar"',
          description: "Where the footer sits.",
          values: [
            {
              name: "bar",
              description:
                "A strip of its own with a line above, for small text and actions.",
            },
            {
              name: "inline",
              description:
                "Inside the body, with no line, for the buttons of a decision.",
            },
          ],
        },
      ],
    },
  ],
  accessibility: [
    "The card has no role of its own; the title is plain text unless you put a heading inside `ChatCardTitle`.",
    "The header icon and the `attention` dot are hidden from screen readers, so the title has to say what the card needs, such as “Aprovação necessária”.",
    "A tone change says nothing on its own: put the error, and the confirmation when it works, in a polite live region that stays mounted, as in the example, so each one is read when it shows up. A new label on the focused button is not always read.",
    "Buttons that change state should stay mounted, as the publish button in the example does, so the focus is not lost.",
  ],
}
