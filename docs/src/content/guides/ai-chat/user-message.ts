import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "delivery",
      title: "Sending, failed and sent",
      description:
        '`delivery` follows your request. The bubble shows up at once and only fades if sending takes more than a second; until it is `"sent"`, the action bar stays out and its space is kept. Here the first attempt fails: "Tentar de novo" calls `onRetrySend`, and the second one goes through.',
    },
    {
      id: "during-work",
      title: "Sent while the agent works",
      description:
        '`workStatus` puts a line above the bubble for a message sent mid-task: "Entrando no trabalho…" shines until the agent picks it up, then it reads "Enviada durante o trabalho".',
    },
    {
      id: "with-mentions",
      title: "Mentions in the bubble",
      description:
        "`children` replaces the plain `text` in the bubble, for mention pills. Keep `text` as the serialized message: it is what the copy button takes, and selecting the bubble by hand copies the same `@post:…` form.",
    },
    {
      id: "locked-edit",
      title: "Locked edit and the More menu",
      description:
        '`editDisabledReason` keeps "Editar" in the bar but blocked, with the reason in its tooltip. `link`, `onQuote` and `plainText` fill the "Mais" menu; quoting hands the message to your app, here as a reply above the composer.',
    },
  ],
  api: [
    {
      component: "UserMessage",
      description:
        'An `article` with the person\'s message in a gray bubble on the right, up to 75% of the column. Past 15 lines the bubble folds with "Mostrar mais".',
      props: [
        {
          name: "text",
          type: "string",
          description:
            'The message as sent. Without `text` or `children`, the bubble reads "Enviou anexos", for a message that is only attachments.',
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Rich content for the bubble, such as `MentionPill`s. It wins over `text`.",
        },
        {
          name: "attachments",
          type: "ReactNode",
          description:
            "Photos and files under the bubble, usually `MessageAttachments`. Its top margin is removed so they sit 8px below.",
        },
        {
          name: "delivery",
          type: '"sent" | "sending" | "failed" | "queued"',
          default: '"sent"',
          description:
            "Where the message is on its way to the server. Only `sent` shows the `actions`; the others keep their space.",
          values: [
            {
              name: "sent",
              description: "Delivered. The action bar shows up.",
            },
            {
              name: "sending",
              description:
                "Optimistic: shown at once, faded to 60% only after a second.",
            },
            {
              name: "failed",
              description:
                'A red "Não enviada · Tentar de novo" line under the bubble, wired to `onRetrySend`.',
            },
            {
              name: "queued",
              description:
                'Offline: faded, with "Na fila · sai quando a conexão voltar".',
            },
          ],
        },
        {
          name: "onRetrySend",
          type: "() => void",
          description: 'Runs on "Tentar de novo" when `delivery` is `failed`.',
        },
        {
          name: "workStatus",
          type: '"sent" | "joining" | "rejected"',
          description:
            "For a message sent while the agent was working: a line above the bubble says whether it made it into the work.",
          values: [
            {
              name: "joining",
              description:
                '"Entrando no trabalho…", shining while the agent has not picked it up.',
            },
            {
              name: "sent",
              description: '"Enviada durante o trabalho": the agent got it.',
            },
            {
              name: "rejected",
              description:
                '"Não entrou no trabalho", in red: the agent could not take it in.',
            },
          ],
        },
        {
          name: "actions",
          type: "ReactNode",
          description:
            "The bar under the bubble, usually `UserMessageActions`.",
        },
        {
          name: "versions",
          type: "ReactNode",
          description:
            "A `VersionSwitcher` above the bubble, for a message that was edited.",
        },
        {
          name: "editing",
          type: "boolean",
          default: "false",
          description: "Swaps the bubble and the bar for the `editor`.",
        },
        {
          name: "editor",
          type: "ReactNode",
          description:
            'What shows while `editing`, usually `MessageEditor`. When it closes and focus would be lost, focus goes back to "Editar".',
        },
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5 | 6",
          default: "4",
          description:
            'The level of the hidden "Você disse" heading, to fit the outline of your page.',
        },
        {
          name: "onCopy",
          type: "(event: React.ClipboardEvent<HTMLElement>) => void",
          description:
            "Runs after the message cleans up a copied selection, with mentions already in their `@kind:label` form.",
        },
      ],
    },
    {
      component: "UserMessageActions",
      description:
        'The bar under the person\'s message, right-aligned in this order: the time, copy, edit and "Mais".',
      props: [
        {
          name: "text",
          type: "string | () => string",
          required: true,
          description:
            "What the copy button puts on the clipboard. A function is read at the moment of the click.",
        },
        {
          name: "onEdit",
          type: "() => void",
          description:
            'Adds the "Editar" button. Usually it sets the message\'s `editing`.',
        },
        {
          name: "editDisabledReason",
          type: "string",
          description:
            'Shows "Editar" blocked, with this reason as its tooltip, such as "Depois desta mensagem o agente publicou o post".',
        },
        {
          name: "time",
          type: "string | number | Date",
          description:
            'When it was sent, at the start of the bar and at the foot of the "Mais" menu. Another day adds the weekday and date.',
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description: "The time zone of `time` and `now`.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The current time, to tell whether `time` is today. Without it the time waits for hydration, so pass it when rendering on the server.",
        },
        {
          name: "reveal",
          type: '"hover" | "always"',
          default: '"hover"',
          description:
            "When the bar shows: on hover or focus of the message, or always.",
          values: [
            {
              name: "hover",
              description:
                "The default in a conversation, so older messages stay quiet.",
            },
            {
              name: "always",
              description:
                "Always in view, for the last message or a single one on its own.",
            },
          ],
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "40px targets and the bar always in view. Without it, it follows the device's `(hover: none)`.",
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
      ],
    },
  ],
  accessibility: [
    'Each message is an `article` with a visually hidden heading, "Você disse", so screen reader users can jump between messages by heading. It is an `h4` unless `headingLevel` says otherwise.',
    'The action bar shows on hover and when focus enters the message, so Tab reaches it. Its icon buttons have names, such as "Copiar", "Editar" and "Mais ações".',
    'The delivery line is a polite live region: a slow send is announced as "Enviando", and a failure as "Não enviada" with a real "Tentar de novo" button. Pressing it keeps the focus on the message while it sends, and brings it back to the button if it fails again.',
    'The `workStatus` line is its own live region, so the change from "Entrando no trabalho…" to the final state is announced.',
    '`editDisabledReason` keeps "Editar" in the Tab order with `aria-disabled`, and the tooltip gives the reason as its description.',
    'When the editor closes and focus has nowhere to go, it returns to the "Editar" button. A successful resend is announced through the message\'s own region, since the editor leaves the page.',
    "The fade of a slow send turns off its transition when the system asks for reduced motion.",
  ],
}
