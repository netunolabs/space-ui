import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "single-request",
      title: "One request on its own",
      description:
        "Without `position` and `total` there is no pager, and after the answer the sheet offers Fechar instead of Próximo pendente. `onAction` returns a Promise for Aprovar and Recusar, so the button spins until the app settles, and Desfazer brings the request back.",
    },
    {
      id: "expired",
      title: "A request that expired",
      description:
        "`expired` swaps the buttons for Abrir conversa and Dispensar, and `outcome` says what stayed the same. Dispensar closes the sheet by itself; the app only handles Abrir conversa.",
    },
    {
      id: "needs-desktop",
      title: "Too big for the phone",
      description:
        "`needs-desktop` keeps the agent and the summary but takes Aprovar away. Abrir no computador and Ver resumo reach `onAction`; here both close the sheet and the page says what comes next.",
    },
  ],
  api: [
    {
      component: "MobileApproval",
      description:
        "A sheet from the bottom of the screen, opened from a notification, to approve or reject one request without opening the conversation.",
      props: [
        {
          name: "agentName",
          type: "string",
          required: true,
          description: "Who asks. It names the sheet.",
        },
        {
          name: "agentHue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          description: "The color of the agent's avatar.",
        },
        {
          name: "requestedAt",
          type: "string | number | Date",
          required: true,
          description: 'When it was asked, shown as "há 5 min".',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The time `requestedAt` counts from. Without it, the clock runs.",
        },
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            "The request in one sentence, with the numbers. It describes the sheet.",
        },
        {
          name: "details",
          type: "{ label: string; value: string }[]",
          description:
            "The before and after in label and value rows, such as Hoje, Proposto and Até.",
        },
        {
          name: "status",
          type: '"pending" | "approved" | "rejected" | "expired" | "needs-desktop"',
          default: '"pending"',
          description: "Where the request is. Your app sets it.",
          values: [
            {
              name: "pending",
              description:
                "The request with Aprovar, Recusar and Abrir conversa.",
            },
            {
              name: "approved",
              description:
                "The result, with Próximo pendente or Fechar, and Desfazer.",
            },
            {
              name: "rejected",
              description:
                "The result, with Próximo pendente or Fechar, and Dizer o motivo.",
            },
            {
              name: "expired",
              description:
                "Nobody answered in time: Abrir conversa and Dispensar.",
            },
            {
              name: "needs-desktop",
              description:
                "Too much to check on a small screen: the summary stays, with Abrir no computador and Ver resumo.",
            },
          ],
        },
        {
          name: "outcome",
          type: "string",
          description:
            "The text under the result: what changes, what stays, why it expired.",
        },
        {
          name: "onAction",
          type: "(action: MobileApprovalAction) => unknown",
          description:
            "Every button of the sheet. Return a Promise from `approve` and `reject` to keep the button spinning until it settles. `dismiss` also closes the sheet.",
          values: [
            { name: "approve", description: "Aprovar." },
            { name: "reject", description: "Recusar." },
            {
              name: "open-conversation",
              description: "Abrir conversa, on a pending or expired request.",
            },
            {
              name: "previous",
              description: "The pager's left arrow, or a swipe to the right.",
            },
            {
              name: "next",
              description:
                "The pager's right arrow, a swipe to the left, or Próximo pendente.",
            },
            { name: "undo", description: "Desfazer, after approving." },
            {
              name: "explain",
              description: "Dizer o motivo, after rejecting.",
            },
            {
              name: "dismiss",
              description: "Fechar or Dispensar. The sheet closes by itself.",
            },
            {
              name: "open-desktop",
              description: "Abrir no computador, on `needs-desktop`.",
            },
            {
              name: "show-summary",
              description: "Ver resumo, on `needs-desktop`.",
            },
          ],
        },
        {
          name: "biometricHint",
          type: "string",
          description:
            "Puts a fingerprint on Aprovar and this line under the buttons. Asking for the fingerprint is up to your `onAction`.",
        },
        {
          name: "position",
          type: "number",
          description:
            'Where this request is among the pending ones, from 1. With `total` above 1, it adds the pager "2 de 3 pendentes".',
        },
        {
          name: "total",
          type: "number",
          description:
            "How many are pending, this one included. Above 1, the result offers Próximo pendente instead of Fechar, so leave out the requests already decided.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the sheet is open. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description:
            "Whether it starts open, when uncontrolled. It does, as when the app mounts it from a notification.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the sheet opens or closes: Escape, a press outside, a drag down or `dismiss`.",
        },
        {
          name: "container",
          type: "HTMLElement | null",
          description:
            "Renders the sheet into this element instead of in place, such as out of a surrounding form.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the sheet, such as a `max-w-md` on wide screens.",
        },
      ],
    },
  ],
  accessibility: [
    "The sheet is a modal dialog named by the agent and described by `summary`; on approved, rejected and expired, the result's title names it instead. Tab stays inside it, and Escape closes it.",
    "It opens with the focus on the sheet itself, so screen readers start from the name and the summary.",
    'When `status` leaves `pending`, the result is announced, such as "Aprovado.", and takes the focus. Back on `pending`, as after Desfazer, the focus goes to the summary.',
    'Aprovar and Recusar announce "Aprovando" and "Recusando" when the Promise from `onAction` takes more than a second.',
    'Every button is at least 44px on both sides. The pager\'s arrows stay focusable with `aria-disabled` at the ends, and "2 de 3 pendentes" is a polite live region.',
    "Swiping sideways between requests works with touch or a pen, not a mouse; the arrows do the same for everyone. The drag handle is hidden from screen readers.",
  ],
}
