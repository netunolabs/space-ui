import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "disabled-reason",
      title: "Saying why it is off",
      description:
        "Press retry: while the agent writes again, `disabledReason` turns both buttons off with `aria-disabled`. They stay in the Tab order and, on hover or focus, the tooltip says why.",
    },
    {
      id: "short-tooltip",
      title: "A short tooltip for a long name",
      description:
        '`tooltip` shows "Fixar" while screen readers hear the whole `label`. The pin is a toggle with `pressedStyle="icon"`, which paints only the icon, and the last button opens its tooltip with `align="end"` so it stays inside the card.',
    },
    {
      id: "shortcut",
      title: "A shortcut in the tooltip",
      description:
        "`shortcut` shows the keys in the tooltip, here ⌘↩ on Apple devices and Ctrl+Enter elsewhere. It does not bind them: the text field handles the keys and the button does the same thing on a click.",
    },
    {
      id: "use-copy",
      title: "Copying from a text button",
      description:
        "`useCopy` is the copy behind `CopyAction`, for a button of your own. It returns `copy`, the `state` that lasts 2 seconds, and the `announcer` region you render next to the button.",
    },
  ],
  api: [
    {
      component: "IconAction",
      description:
        "A quiet icon-only `Button` with a tooltip. It takes the props of `Button` except `variant`, `size` and `children`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The name of the button, its `aria-label`, and the tooltip text when there is no `tooltip`.",
        },
        {
          name: "icon",
          type: "Icon",
          required: true,
          description: "A Tabler icon, drawn at 16px.",
        },
        {
          name: "tooltip",
          type: "string",
          description:
            'A shorter tooltip text when the name is long, such as "Mais" for "Mais ações da mensagem". The name stays the `label`.',
        },
        {
          name: "size",
          type: '"xs" | "sm"',
          default: '"sm"',
          description: "The size of the square.",
          values: [
            {
              name: "xs",
              description:
                "24px, for dense places such as the bar under a message or an image tile.",
            },
            {
              name: "sm",
              description: "28px, for headers and the composer.",
            },
          ],
        },
        {
          name: "pressed",
          type: "boolean",
          description:
            "Makes it a toggle that announces `aria-pressed`. Leave it out for a plain action.",
        },
        {
          name: "onPressedChange",
          type: "(pressed: boolean) => void",
          description:
            "Runs with the new value on each press, before `onClick`. It needs `pressed`.",
        },
        {
          name: "pressedStyle",
          type: '"background" | "icon"',
          default: '"background"',
          description: "How a pressed toggle looks.",
          values: [
            {
              name: "background",
              description: "Fills the square, for a toggle among actions.",
            },
            {
              name: "icon",
              description:
                "Only the icon takes the text color, for a toggle that should stay quiet.",
            },
          ],
        },
        {
          name: "disabledReason",
          type: "string",
          description:
            "Turns the button off with `aria-disabled` and shows the reason in the tooltip, as a description. The button stays in the Tab order.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Turns the button off without a reason. Prefer `disabledReason` when people need to know why.",
        },
        {
          name: "focusableWhenDisabled",
          type: "boolean",
          description:
            "Keeps a `disabled` button in the Tab order. `disabledReason` turns it on for you.",
        },
        {
          name: "shortcut",
          type: "string",
          description:
            'The keys shown in the tooltip, such as `"mod+enter"`, where `mod` is ⌘ on Apple and Ctrl elsewhere. It does not bind them.',
        },
        {
          name: "delay",
          type: "number",
          default: "400",
          description: "Milliseconds on hover before the tooltip opens.",
        },
        {
          name: "side",
          type: '"top" | "bottom" | "left" | "right" | "start" | "end" | "inline-start" | "inline-end"',
          default: '"top"',
          description:
            "Where the tooltip opens. It flips when there is no room.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          description:
            "How the tooltip lines up with the button. Use `end` for a button at the right edge.",
        },
        {
          name: "closeOnPress",
          type: "boolean",
          description:
            "Whether a press closes the tooltip. `CopyAction` sets it to `false` so the tooltip can turn into the confirmation.",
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
          description:
            "Classes for the icon, such as a rotation for a chevron.",
        },
      ],
    },
    {
      component: "CopyAction",
      description:
        "An `IconAction` that copies text. For 2 seconds the icon turns into a green check and the name into `copiedLabel`; on failure, into an alert and `errorAnnouncement`. It takes the props of `IconAction` except `pressed`, `onPressedChange`, `onClick` and `closeOnPress`.",
      props: [
        {
          name: "text",
          type: "string | () => string",
          required: true,
          description:
            "What goes to the clipboard, or a function that reads it at the moment of the click.",
        },
        {
          name: "label",
          type: "string",
          default: '"Copiar"',
          description: "The name before copying.",
        },
        {
          name: "copiedLabel",
          type: "string",
          default: '"Copiado"',
          description: "The name for 2 seconds after copying.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear after copying, such as "Legenda copiada". Without it, `copiedLabel`.',
        },
        {
          name: "errorAnnouncement",
          type: "string",
          default: '"Não deu para copiar"',
          description:
            "What screen readers hear, and the name for 2 seconds, when the copy fails.",
        },
        {
          name: "icon",
          type: "Icon",
          default: "IconCopy",
          description: "The icon before copying.",
        },
        {
          name: "onCopy",
          type: "(text: string) => void",
          description: "Runs with the copied text once the copy works.",
        },
      ],
    },
    {
      component: "useCopy",
      description:
        "The hook behind `CopyAction`: `useCopy(options)` returns `{ copy, state, announcer }`. The first four rows are its options.",
      props: [
        {
          name: "text",
          type: "string | () => string",
          required: true,
          description: "What goes to the clipboard.",
        },
        {
          name: "announcement",
          type: "string",
          default: '"Copiado"',
          description: "What screen readers hear after copying.",
        },
        {
          name: "errorAnnouncement",
          type: "string",
          default: '"Não deu para copiar"',
          description: "What screen readers hear when the copy fails.",
        },
        {
          name: "onCopy",
          type: "(text: string) => void",
          description: "Runs with the copied text once the copy works.",
        },
        {
          name: "copy",
          type: "() => void",
          description: "Returned. Copies the text; call it from your button.",
        },
        {
          name: "state",
          type: '"idle" | "copied" | "failed"',
          description:
            "Returned. `copied` or `failed` for 2 seconds after a copy, then `idle` again.",
        },
        {
          name: "announcer",
          type: "ReactNode",
          description:
            "Returned. The live region to render next to the button; `null` inside an `AnnouncerContext`, whose region speaks instead.",
        },
      ],
    },
  ],
  accessibility: [
    "The icon has `aria-hidden` and the button is named by `label`. With a shorter `tooltip`, the name is still the whole `label`.",
    "`pressed` turns the button into a toggle that announces `aria-pressed`.",
    "`disabledReason` uses `aria-disabled` instead of `disabled`, so the button keeps its place in the Tab order, and the reason becomes the tooltip's description, read after the name.",
    "With `shortcut`, the button gets `aria-keyshortcuts`, and the keys in the tooltip are hidden from screen readers.",
    "After a copy, `CopyAction` and `useCopy` speak the announcement in a polite live region. `CopyAction` also keeps its tooltip open while it turns into the confirmation.",
  ],
}
