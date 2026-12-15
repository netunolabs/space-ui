import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "collapse-with-footer",
      title: "Collapsed by the person",
      description:
        'Pass `collapse` to the composer\'s `onCollapse` and it shows "Recolher". Here the state is controlled, so the `ComposerFooter` folds with it through `collapsed`, and `auto={false}` leaves the choice to the person. A new `conversation` opens the composer again; the draft lives in your app, so Nova conversa clears it too.',
    },
    {
      id: "narrow-column",
      title: "When space is short",
      description:
        "In a column up to 480px wide, `auto` keeps the compact line until the person goes in. Click or Tab into the field and the full composer opens with the caret at the end; leave it and the line comes back, with the draft kept by your app.",
    },
  ],
  api: [
    {
      component: "CompactComposer",
      description:
        "One 48px line: `start`, the draft on one line, and `end`. A press on the frame around the field focuses it. It also takes the props of a `div`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The name of the field for screen readers: "Mensagem para Mídia paga". Use the same one as the full composer.',
        },
        {
          name: "placeholder",
          type: "string",
          description:
            'A shorter hint than the full composer\'s: "Pergunte algo à Mídia paga".',
        },
        {
          name: "value",
          type: "string",
          description:
            "The draft. Share it with the full composer, since the two swap entirely.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          description: "Runs as the person types.",
        },
        {
          name: "onExpand",
          type: "() => void",
          description:
            "Asks for the full composer when the field gets focus or a press, or on any key but Tab, Escape and the modifiers. Pass the `expand` from `CollapsibleComposer`.",
        },
        {
          name: "start",
          type: "ReactNode",
          description: "The left side, such as an `AttachmentCount`.",
        },
        {
          name: "end",
          type: "ReactNode",
          description:
            "The right side: the microphone and the send or stop button. Pressing them does not open the composer.",
        },
        {
          name: "overlay",
          type: "ReactNode",
          description:
            "Covers the whole line, such as the `RecordingBar`, and makes what is under it inert.",
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "Phone sizes: 56px line, 16px text. It waits up to 350 ms for the keyboard to come up before asking to expand, so the screen does not jump.",
        },
      ],
    },
    {
      component: "CollapsibleComposer",
      description:
        "Swaps the full composer for the compact line and back. The two are rendered by your functions and swap entirely, so the draft, the model and the files live in your app. It also takes the props of a `div`.",
      props: [
        {
          name: "expanded",
          type: "(controls: { collapse: () => void }) => ReactNode",
          required: true,
          description:
            'Renders the full composer. Pass `collapse` to its `onCollapse` to offer the "Recolher" button.',
        },
        {
          name: "compact",
          type: "(controls: { expand: () => void }) => ReactNode",
          required: true,
          description:
            "Renders the `CompactComposer`. Pass `expand` to its `onExpand`.",
        },
        {
          name: "auto",
          type: "boolean",
          default: "true",
          description:
            "Compacts by itself in a box up to 480px wide, in a window up to 416px tall and with `touch`, while the focus is outside.",
        },
        {
          name: "collapsed",
          type: "boolean",
          description:
            "Collapsed by the person, to control it with `onCollapsedChange`.",
        },
        {
          name: "defaultCollapsed",
          type: "boolean",
          default: "false",
          description: "Whether it starts collapsed, when uncontrolled.",
        },
        {
          name: "onCollapsedChange",
          type: "(collapsed: boolean) => void",
          description:
            "Runs when the person collapses it or opens it again. Compacting for lack of space does not call it.",
        },
        {
          name: "conversation",
          type: "string",
          description:
            "The id of the open conversation. Changing it undoes the collapse, so each conversation starts with the full composer.",
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "On a phone, it stays compact until the field gets focus. Pass `touch` to both composers too.",
        },
      ],
    },
  ],
  accessibility: [
    "The compact field is a text input named by `label`, so screen readers announce the same field in both modes.",
    "Focusing it opens the full composer and moves focus to the text area with the caret at the end; nothing is lost between the two.",
    '"Recolher" moves focus to the compact field without opening the composer again.',
    "With an `overlay`, the field and the buttons under it become `inert`, out of the Tab order. When the overlay leaves with focus inside it, focus goes back to the field without opening the composer.",
    "The change of height between the two modes is not animated when reduced motion is on.",
  ],
}
