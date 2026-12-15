import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "irreversible",
      title: "An action that cannot be undone",
      description:
        "Without `onUndo`, `action` puts the opposite action at the end of the line, here deleting the reply. `link` leads to the result, `meta` says who approved it and `details` opens the reply and its ID when the sentence is clicked. Once deleted, the app drops the link and the action and adds a receipt of the deletion, with `announce` since it appears while the person is there.",
    },
    {
      id: "platform-confirmation",
      title: "Waiting for the platform",
      description:
        '`status="pending"` spins the icon while the platform has not confirmed, and `meta` says what is missing. The app then swaps it for `done` or `failed`; with `announce`, screen readers hear each change. Publishing the 2-minute version fails here, and its `action` tries again.',
    },
    {
      id: "undo-window",
      title: "The undo window",
      description:
        '`undoUntil` is the deadline: "Desfazer" counts the minutes left and goes away at the end. `now` lets the app drive the clock, as here and in tests; without it the receipt reads the time every 5 seconds. Undo runs at once, with no confirmation: the app swaps the receipt for `undone` with `undoneAt`.',
    },
  ],
  api: [
    {
      component: "ActionReceipt",
      description:
        "One line that records what went out of the app: a post, a reply, a budget change. It never dims, so the record stays readable in the history.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            'What was done, in one sentence: "Publicado no Instagram às 18:02".',
        },
        {
          name: "status",
          type: '"done" | "pending" | "failed" | "undone"',
          default: '"done"',
          description: "What happened to the action.",
          values: [
            {
              name: "done",
              description:
                "A green check. With `onUndo` and `undoUntil`, the Desfazer button.",
            },
            {
              name: "pending",
              description:
                "A spinning icon, while the platform has not confirmed.",
            },
            {
              name: "failed",
              description:
                "A red X. On a narrow column the `meta` with the reason moves below the sentence.",
            },
            {
              name: "undone",
              description:
                'A back arrow and, with `undoneAt`, "Desfeito às 10:15".',
            },
          ],
        },
        {
          name: "title",
          type: "string",
          description:
            "The text of the tooltip and of the announcement when `children` is not plain text.",
        },
        {
          name: "link",
          type: "{ href: string; label: string }",
          description:
            "A link to the result after the sentence, such as the post. A link to another site opens in a new tab.",
        },
        {
          name: "meta",
          type: "ReactNode",
          description:
            'A note after the sentence: "Aprovado por você", the reason of a failure, what the platform is missing. Hidden on a narrow column, except on `failed`.',
        },
        {
          name: "undoUntil",
          type: "Date | number | string",
          description:
            "Until when the action can be undone. The button counts the minutes left and goes away at the end.",
        },
        {
          name: "onUndo",
          type: "() => void",
          description:
            "Undoes the action, with no confirmation. Switch the receipt to `undone` in it.",
        },
        {
          name: "undoneAt",
          type: "Date | number | string",
          description:
            'When it was undone, shown as "Desfeito às 10:15" on `undone` when there is no `meta`.',
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed current time for the undo countdown. Without it the receipt reads the clock every 5 seconds, and on the server the button waits for hydration.",
        },
        {
          name: "action",
          type: "{ label: string; onClick: () => void }",
          description:
            'The opposite action when undo is not available, or no longer is: "Excluir post", "Reconectar conta".',
        },
        {
          name: "details",
          type: "DetailItem[]",
          description:
            "Before and after and the platform IDs. With them, the sentence becomes a button that opens the list.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Controls whether the list of `details` shows. Pair it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Shows the list of `details` from the first render.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs with the new state when the sentence is clicked.",
        },
        {
          name: "announce",
          type: "boolean",
          default: "false",
          description:
            "Tells screen readers the sentence and the `meta` when the receipt appears and on each change. An undo is announced even without it.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the root, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "NotifyBell",
      description:
        'The "Me avise quando ficar pronto" bell of a long task. `BackgroundTask` renders it while running.',
      props: [
        {
          name: "notify",
          type: "boolean",
          description: "Whether the notice is on, when the app controls it.",
        },
        {
          name: "defaultNotify",
          type: "boolean",
          default: "false",
          description: "Whether it starts on.",
        },
        {
          name: "onNotifyChange",
          type: "(notify: boolean) => void",
          description: "Runs when the person turns it on or off.",
        },
        {
          name: "notifyLabel",
          type: "string",
          default: '"Me avise quando ficar pronto"',
          description: "The name and tooltip of the bell.",
        },
        {
          name: "notifyMenu",
          type: "NotifyMenuOptions",
          description:
            "With channels, the bell opens a menu of checkboxes instead of turning on and off.",
        },
      ],
    },
    {
      component: "NotifyMenuOptions",
      description: "The shape of `notifyMenu`.",
      props: [
        {
          name: "channels",
          type: "{ value: string; label: string }[]",
          required: true,
          description: 'Where to notify: "No app", "No celular", "Por e-mail".',
        },
        {
          name: "value",
          type: "string[]",
          description: "The channels chosen, when the app controls them.",
        },
        {
          name: "defaultValue",
          type: "string[]",
          default: "[]",
          description: "The channels chosen at first.",
        },
        {
          name: "onValueChange",
          type: "(value: string[]) => void",
          description: "Runs with every channel chosen after each change.",
        },
      ],
    },
    {
      component: "ReceiptLine",
      description:
        "The parts below build a line of your own in the same style, as `BackgroundTask` does. This is the 28px row: only the header in it truncates.",
      props: [
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `div`, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "ReceiptMeta",
      description: "The 12px note that never wraps, such as the approval.",
      props: [
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `span`, which also takes the other `span` attributes.",
        },
      ],
    },
    {
      component: "ReceiptLink",
      description:
        "The link to the result. A link to another site opens in a new tab, with an icon and a hidden note for screen readers.",
      props: [
        {
          name: "href",
          type: "string",
          description: "Where it goes.",
        },
        {
          name: "external",
          type: "boolean",
          description:
            "Forces or prevents the new tab. By default, any http(s) link to another site opens in one.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `a`, which also takes the other `a` attributes.",
        },
      ],
    },
    {
      component: "ReceiptAction",
      description:
        "The 24px ghost `Button` at the end of the line, such as Desfazer or Excluir post. It takes every `Button` prop.",
      props: [
        {
          name: "onClick",
          type: "MouseEventHandler<HTMLButtonElement>",
          description: "What the button does.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the button.",
        },
      ],
    },
    {
      component: "ReceiptTextButton",
      description:
        "A 12px text-only button, such as Tentar de novo or Cancelar.",
      props: [
        {
          name: "intent",
          type: '"stop" | "plain"',
          default: '"plain"',
          description: "What kind of action it is.",
          values: [
            {
              name: "plain",
              description: "Muted text that darkens on hover: Tentar de novo.",
            },
            {
              name: "stop",
              description:
                "Turns red and underlined on hover, to stop something: Cancelar, Parar.",
            },
          ],
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `button`, which also takes the other `button` attributes.",
        },
      ],
    },
  ],
  accessibility: [
    'The "Desfazer" button says in its name, in full, how long is left: "Desfazer, faltam 9 minutos".',
    "When undo ends its window, or the action button goes away, the focus moves to the receipt instead of getting lost.",
    "An undo is announced to screen readers, and with `announce`, so are the receipt's appearance and each change of state.",
    "With `details`, the sentence is a button with `aria-expanded`, opened by Enter and Space; the link and the action stay outside it.",
    "The state is never only color: each one has its own icon, and failures carry their reason in the `meta`.",
    'The notify bell is a toggle with `aria-pressed`, named "Me avise quando ficar pronto"; with `notifyMenu`, it opens a menu of checkbox items.',
  ],
}
