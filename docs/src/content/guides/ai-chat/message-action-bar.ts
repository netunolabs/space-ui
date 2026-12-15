import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "own-message",
      title: "In a message of your own",
      description:
        "The bar shows on hover or focus of the nearest `group/message`, so a message you build yourself needs that class. `MessageAction` adds your own actions; with `disabledReason` an action stays in reach and its tooltip says why it is blocked. Hover the message, or Tab into it, to see the bar.",
    },
    {
      id: "more-menu",
      title: 'Your own items in "Mais"',
      description:
        "`MessageMoreMenu` takes children between its copy items and the time at its foot. `MessageMenuCopyItem` copies and confirms with a toast, here with the sources added; any `MenuItem` of your app fits too.",
    },
    {
      id: "touch",
      title: "On a touch screen",
      description:
        "`touch` keeps the bar in view and grows the targets to 40 × 32px. Without the prop, it follows the device: a phone gets this bar on its own.",
    },
  ],
  api: [
    {
      component: "MessageActions",
      description:
        "The 24px strip under a message that holds its actions and the time. Its height is reserved even while hidden, so showing it never pushes the conversation.",
      props: [
        {
          name: "side",
          type: '"start" | "end"',
          default: '"start"',
          description: "Which message it belongs to.",
          values: [
            {
              name: "start",
              description:
                "The agent's reply: aligned left, with the time last.",
            },
            {
              name: "end",
              description:
                "The person's message: aligned right, with the time first.",
            },
          ],
        },
        {
          name: "reveal",
          type: '"hover" | "always"',
          default: '"hover"',
          description: "When the bar shows.",
          values: [
            {
              name: "hover",
              description:
                "On hover or focus of the `group/message` around it, or while one of its menus is open. For older messages.",
            },
            {
              name: "always",
              description:
                "Always in view, as on the last reply of the conversation.",
            },
          ],
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "40 × 32px targets, 20px icons and the bar always in view. Without it, it follows the device's `(hover: none)`.",
        },
        {
          name: "time",
          type: "string | number | Date",
          description:
            'When the message was sent: "14:32" today, with the weekday and date on another day.',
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
          name: "children",
          type: "ReactNode",
          description:
            "The actions: `MessageAction`s, a `CopyAction`, the feedback thumbs and `MessageMoreMenu` last.",
        },
      ],
    },
    {
      component: "MessageAction",
      description:
        "A 24px icon button for the bar, with its tooltip below and aligned to the bar's side. It takes the props of a `Button` too, such as `onClick` and `disabled`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The button's accessible name, and the tooltip text unless `tooltip` is set.",
        },
        {
          name: "icon",
          type: "Icon",
          required: true,
          description: "A Tabler icon, such as `IconRefresh`.",
        },
        {
          name: "tooltip",
          type: "string",
          description:
            'A shorter tooltip when the name is long, such as "Mais" for "Mais ações". The name stays `label`.',
        },
        {
          name: "disabledReason",
          type: "string",
          description:
            "Blocks the action but keeps it in the Tab order, and the tooltip shows the reason instead of the name.",
        },
        {
          name: "onClick",
          type: "(event, details) => unknown",
          description:
            "What the action does. Return a Promise to keep the button pending until it settles.",
        },
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "start" | "end" | "inline-start" | "inline-end"',
          default: '"bottom"',
          description: "Where the tooltip opens.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          description:
            "How the tooltip lines up with the button. By default it follows the bar's `side`, so it never runs off the column.",
        },
        {
          name: "delay",
          type: "number",
          default: "400",
          description: "Milliseconds before the tooltip opens on hover.",
        },
        {
          name: "strokeWidth",
          type: "number",
          default: "1.75",
          description: "The stroke of the icon.",
        },
        {
          name: "iconClassName",
          type: "string",
          description: "Classes for the icon, such as a smaller size.",
        },
      ],
    },
    {
      component: "MessageMoreMenu",
      description:
        'The "Mais ações" button and its menu. Each item exists only with its prop; with none and no children, the button is not rendered.',
      props: [
        {
          name: "link",
          type: "string",
          description: 'Adds "Copiar link da mensagem", confirmed by a toast.',
        },
        {
          name: "onQuote",
          type: "() => void",
          description:
            'Adds "Citar na conversa"; your app puts the quote in the composer.',
        },
        {
          name: "plainText",
          type: "string | () => string",
          description: 'Adds "Copiar como texto simples".',
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Your items, between the copy items and the time, such as a `MessageMenuCopyItem` or a `MenuItem`.",
        },
        {
          name: "time",
          type: "string | number | Date",
          description:
            'The time at the foot of the menu, as "Hoje, 14:32" or with the date.',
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
          description: "The current time, to tell whether `time` is today.",
        },
        {
          name: "side",
          type: '"start" | "end"',
          default: '"start"',
          description:
            'The edge the menu lines up with. Pass `"end"` on the person\'s message.',
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the menu is open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the menu opens or closes.",
        },
      ],
    },
    {
      component: "MessageMenuCopyItem",
      description:
        'A copy item for the "Mais" menu. The menu closes, so it confirms with a toast instead of a check.',
      props: [
        {
          name: "text",
          type: "string | () => string",
          required: true,
          description:
            "What it copies. A function is read when the item is chosen.",
        },
        {
          name: "icon",
          type: "Icon",
          required: true,
          description: "A Tabler icon for the item.",
        },
        {
          name: "done",
          type: "string",
          default: '"Copiado"',
          description:
            'The toast after copying, such as "Copiado com as fontes". A failure shows "Não deu para copiar".',
        },
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description: "The item's text.",
        },
      ],
    },
  ],
  accessibility: [
    'With `reveal="hover"` the bar is only transparent, never removed: it stays in the Tab order and shows when focus enters the message, so the keyboard reaches every action.',
    'Each action is an icon button named by its `label`, with the name in a tooltip; "Mais ações" has the shorter tooltip "Mais".',
    "`disabledReason` sets `aria-disabled` instead of `disabled`, so the action keeps its Tab stop, and the tooltip gives the reason as its description.",
    '"Mais ações" opens a menu: the arrow keys move between items, typing jumps to one, and Escape closes it and returns focus to the button.',
    'Menu copies confirm with a toast, such as "Link da mensagem copiado", and a failed copy says "Não deu para copiar".',
    "The fade of the bar turns off its transition when the system asks for reduced motion.",
  ],
}
