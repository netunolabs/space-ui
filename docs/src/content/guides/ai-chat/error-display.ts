import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "by-cause",
      title: "One line for each cause",
      description:
        'A rate limit and an outage are `recoverable`: the agent gets there on its own, so the line waits its turn. A revoked access and an unknown failure are `blocking`: the person has to act, so the line is an alert. The outage links to the status page with `ConversationErrorLink`, and the unknown failure opens "Detalhes" from the start with `defaultDetailsOpen`. Here every attempt fails again after a moment.',
    },
    {
      id: "turn-stopped",
      title: "A turn that stopped",
      description:
        'When a turn ends before the work is done, `TurnStoppedCard` sits right above the composer and says why and what was kept. "Continuar" calls `onContinue`: the card leaves, and the focus goes to the composer, since the button that had it is gone.',
    },
  ],
  api: [
    {
      component: "ConversationError",
      description:
        "An error as a row of the conversation: an icon, what went wrong, what happens now, a way out and the technical code for support. No red banner.",
      props: [
        {
          name: "severity",
          type: '"recoverable" | "blocking"',
          default: '"recoverable"',
          description: "Who can solve it, which sets the icon and the role.",
          values: [
            {
              name: "recoverable",
              description:
                "The agent gets there by retrying or waiting: an amber triangle in a polite `status`.",
            },
            {
              name: "blocking",
              description:
                "Nothing goes on until the person acts: a red circle in an `alert`, which interrupts the screen reader.",
            },
          ],
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description:
            'What went wrong, in plain words: "O Instagram está limitando pedidos agora".',
        },
        {
          name: "description",
          type: "ReactNode",
          description:
            'What happens now and whether anything was lost: "Nada foi alterado nas campanhas."',
        },
        {
          name: "attempt",
          type: "{ current: number; total: number }",
          description:
            'The automatic attempt in course, shown as "2 de 5" after the title.',
        },
        {
          name: "retryAt",
          type: "string | number | Date",
          description:
            'When the next automatic attempt runs. The description ends with "Vou tentar de novo em 27 s." and counts down every second.',
        },
        {
          name: "onRetryDue",
          type: "() => void",
          description:
            "Runs once when a countdown the row saw running reaches zero; start the attempt there. Mounting with `retryAt` already past does not call it.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the countdown, for tests. Without it, the countdown follows the real clock and shows only after hydration.",
        },
        {
          name: "retrying",
          type: "boolean",
          default: "false",
          description:
            "An attempt is running: the icon spins, the title becomes `retryingTitle`, and the count and the countdown hide.",
        },
        {
          name: "retryingTitle",
          type: "string",
          default: '"Tentando agora…"',
          description: "The title while `retrying`.",
        },
        {
          name: "action",
          type: "ReactNode",
          description:
            "The way out, a `ConversationErrorAction` or a `ConversationErrorLink`. A second one goes in the same fragment.",
        },
        {
          name: "details",
          type: "string",
          description:
            'The technical code for support, such as "meta_api 503 · req 8f2c", under "Detalhes" with a "Copiar para o suporte" button. Without it there is no "Detalhes".',
        },
        {
          name: "detailsOpen",
          type: "boolean",
          description: 'Whether "Detalhes" is open, to control it.',
        },
        {
          name: "defaultDetailsOpen",
          type: "boolean",
          description:
            'Opens "Detalhes" on mount, as for a failure with no plain explanation.',
        },
        {
          name: "onDetailsOpenChange",
          type: "(open: boolean) => void",
          description: 'Runs when "Detalhes" opens or closes.',
        },
        {
          name: "live",
          type: "boolean",
          default: "true",
          description:
            "`false` for errors that come back with the history when a conversation reopens: they show without a live region and are not read again.",
        },
      ],
    },
    {
      component: "ConversationErrorAction",
      description:
        "The ghost button of the row. It takes the `Button` props except `variant` and `size`, such as `onClick`, `disabled` and `focusableWhenDisabled`.",
      props: [
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon before the label, such as `IconRefresh`.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: 'The label, a verb: "Tentar agora", "Reconectar conta".',
        },
      ],
    },
    {
      component: "ConversationErrorLink",
      description:
        'The same look as a link that leaves the app, such as the platform\'s status page. It opens in a new tab with `rel="noopener noreferrer"`.',
      props: [
        {
          name: "href",
          type: "string",
          description: "Where it goes, such as the platform's status page.",
        },
        {
          name: "icon",
          type: "Icon",
          description:
            "A Tabler icon before the label, such as `IconExternalLink`.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: 'The label: "Ver o status da Meta".',
        },
      ],
    },
    {
      component: "TurnStoppedCard",
      description:
        "The card above the composer when a turn stopped before the end. Import it from `@/components/ui/ai-chat/conversation-error.turn-stopped`. On a narrow card the reason wraps to two lines under the title; on a wide one it is cut.",
      props: [
        {
          name: "reason",
          type: "string",
          required: true,
          description:
            "Why it stopped and whether anything was lost. Cut on a wide card, its full text stays in the tooltip.",
        },
        {
          name: "title",
          type: "string",
          default: '"O trabalho parou"',
          description: "The title before the reason.",
        },
        {
          name: "actionLabel",
          type: "string",
          default: '"Continuar"',
          description: "The label of the button.",
        },
        {
          name: "onContinue",
          type: "() => void",
          description:
            "Runs from the button. Resume the turn and move the focus, since the card usually leaves.",
        },
        {
          name: "live",
          type: "boolean",
          default: "true",
          description:
            "`false` when the card comes back with a reopened conversation: it shows without being read again.",
        },
      ],
    },
  ],
  accessibility: [
    'A `recoverable` row is a polite `status`; a `blocking` one is an `alert`, which interrupts. The region covers only the title and the description, so opening "Detalhes" or copying the code does not make the screen reader read the row again.',
    'The countdown is inside that region with `aria-live="off"`: it is heard with the message, not every second.',
    '"Detalhes" is a button with `aria-expanded`, and the code is out of the DOM while it is closed. "Copiar para o suporte" turns into "Copiado" and announces "Detalhes copiados".',
    "The icons are hidden from screen readers and never carry the meaning alone: the title says what happened.",
    '`ConversationErrorLink` opens a new tab and says so to screen readers with a hidden "(abre numa aba nova)".',
    "`TurnStoppedCard` is a polite `status` around its title and reason, with the button outside the region.",
    "`live={false}` drops the roles, for errors and cards that come back when a conversation reopens.",
  ],
}
