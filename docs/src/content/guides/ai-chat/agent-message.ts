import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "streaming",
      title: "While the reply arrives",
      description:
        "`streaming` sets `aria-busy` and keeps the action bar out until the reply ends, with its space reserved so nothing jumps when it shows up.",
    },
    {
      id: "with-speaker",
      title: "When the speaker changes",
      description:
        "After a delegation, `showSpeaker` puts the avatar, the name and the time above the text. `hue` paints the avatar with the agent's color.",
    },
    {
      id: "versions",
      title: "Versions and retry",
      description:
        "`versions` opens the bar with the ‹ 2/3 › switcher, and `onRetry` and `onRetryWith` add the retry button and its menu of adjustments. Each retry here adds a version until there are three.",
    },
    {
      id: "collapsible",
      title: "Long replies",
      description:
        '`collapsible` folds the reply at 15 lines with a "Mostrar mais" button, like a long message from the person.',
    },
  ],
  api: [
    {
      component: "AgentMessage",
      description:
        "An `article` with the reply as running text, with no bubble. Rich blocks, such as a post or metrics, go in the children and take the column width. A Cmd + C inside it copies clean text, with mentions serialized and citation numbers left out, plus the same selection as HTML, so links and lists survive a paste into a rich editor. Your own `onCopy` runs after.",
      props: [
        {
          name: "agentName",
          type: "string",
          required: true,
          description:
            'Who answers. It becomes the heading screen readers hear: "Community manager disse".',
        },
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5 | 6",
          default: "4",
          description:
            "The level of that heading, to fit the outline of your page. With `showSpeaker` it is the visible name.",
        },
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The reply, as rendered markdown, with the rich blocks in between.",
        },
        {
          name: "actions",
          type: "ReactNode",
          description:
            "The action bar, usually `AgentMessageActions`. Without it nothing is reserved, as inside a collapsed turn.",
        },
        {
          name: "sources",
          type: "ReactNode",
          description:
            "The sources, between the text and the bar, such as a `CitationList`.",
        },
        {
          name: "streaming",
          type: "boolean",
          default: "false",
          description:
            "The reply is still arriving: `aria-busy`, and the bar's space stays empty.",
        },
        {
          name: "showSpeaker",
          type: "boolean",
          default: "false",
          description:
            "Shows the avatar, the name and the time above the text, for when the speaker changed.",
        },
        {
          name: "hue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          description: "The agent's color, on the avatar of `showSpeaker`.",
        },
        {
          name: "time",
          type: "string | number | Date",
          description: "When it was sent, shown next to the speaker.",
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description: "The time zone of `time`.",
        },
        {
          name: "dimmed",
          type: "boolean",
          default: "false",
          description:
            "Fades the text to 60%, for an older version or what comes after an edit.",
        },
        {
          name: "collapsible",
          type: "boolean",
          default: "false",
          description: 'Folds at 15 lines with "Mostrar mais".',
        },
      ],
    },
    {
      component: "AgentMessageActions",
      description:
        "The bar under the reply, in this order: versions, copy, retry, feedback, more and the time.",
      props: [
        {
          name: "text",
          type: "string | () => string",
          required: true,
          description: "What the copy button puts on the clipboard.",
        },
        {
          name: "time",
          type: "string | number | Date",
          description: "When the reply was sent, at the end of the bar.",
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description: "The time zone of `time` and `now`.",
        },
        {
          name: "reveal",
          type: '"hover" | "always"',
          default: '"hover"',
          description:
            "`hover` shows the bar on hover or focus; `always` keeps it in view, as on the last reply.",
        },
        {
          name: "versions",
          type: "{ value, count, onValueChange?, generating? }",
          description:
            "With two versions or more, the ‹ 2/3 › switcher opens the bar. `value` counts from 0.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Adds the retry button.",
        },
        {
          name: "onRetryWith",
          type: "(modifier: string) => void",
          description:
            'Adds the menu of adjustments next to retry. It receives the choice, such as `"shorter"` or `"formal"`.',
        },
        {
          name: "retryDisabledReason",
          type: "string",
          description:
            'Blocks retry and says why in the tooltip, such as "Espere o agente terminar".',
        },
        {
          name: "feedback",
          type: "ReactNode",
          description:
            "The rating, between retry and more, such as `FeedbackThumbs`.",
        },
        {
          name: "moreItems",
          type: "ReactNode",
          description:
            'Extra items in the "Mais" menu, such as a `MessageMenuCopyItem` for "Copiar com fontes".',
        },
        {
          name: "link",
          type: "string",
          description: 'Adds "Copiar link da mensagem" to the menu.',
        },
        {
          name: "onQuote",
          type: "() => void",
          description:
            'Adds "Citar na conversa" to the menu; your app puts the quote in the composer.',
        },
        {
          name: "plainText",
          type: "string | () => string",
          description: 'Adds "Copiar como texto simples" to the menu.',
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "40px targets and the bar always in view. Without it, it follows the device's `(hover: none)`.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The current time, to tell whether the reply is from today. Pass it when rendering on the server.",
        },
      ],
    },
  ],
  accessibility: [
    'Each reply is an `article` with a heading screen readers hear, "Community manager disse", so people can jump between messages by heading. It is an `h4` unless `headingLevel` says otherwise, and visually hidden unless `showSpeaker` is on.',
    "With `showSpeaker`, the time stays out of the heading, which reads only the name.",
    "`streaming` sets `aria-busy` on the article, and the bar shows up only when the reply is complete.",
    'The bar appears on hover and on focus, so Tab reaches it. Every button is named by its tooltip, such as "Copiar" and "Tentar de novo".',
    'Copying confirms with a check and a screen reader announcement, and the button is named "Copiado" for two seconds.',
    "With the focus in the message, Alt + ← and Alt + → switch versions.",
    "`dimmed` stops at 60% opacity, the lowest that still passes AA contrast.",
  ],
}
