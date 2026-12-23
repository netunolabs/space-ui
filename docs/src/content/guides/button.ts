import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "sizes",
      title: "Sizes",
      description:
        "Five text sizes and four icon sizes. `compact` is the 28px button of the chat bars and cards. The `icon-*` sizes are for icon-only buttons, and they require an `aria-label`.",
    },
    {
      id: "with-icon",
      title: "With an icon",
      description:
        "Tabler icons go in as children and get `size-4` on their own. The side padding adjusts when there is an icon.",
    },
    {
      id: "as-link",
      title: "As a link",
      description:
        "`render` swaps the element and keeps the look and behavior. Use it with your router's `Link` to navigate without losing the style.",
    },
    {
      id: "async",
      title: "Async actions",
      description:
        'When `onClick` returns a Promise, the button stays pending until it settles: it gets `data-pending` and `aria-busy`, ignores repeated clicks and, after one second, announces `pendingAnnouncement` to screen readers. Children with `data-show="idle"` hide while it waits, and those with `data-show="pending"` show up.',
    },
  ],
  api: [
    {
      component: "Button",
      description:
        "Renders a `button`, or the element in `render`. `buttonVariants({ variant, size })` gives the same classes to another element, such as a `DialogClose`.",
      props: [
        {
          name: "variant",
          type: '"default" | "secondary" | "outline" | "ghost" | "quiet" | "raised" | "link" | "destructive"',
          default: '"default"',
          description: "How much the action stands out. When to use each one:",
          values: [
            {
              name: "default",
              description:
                "The main action on the screen. One per area: it is the darkest button on the screen, a gray that stays the same in both themes.",
            },
            {
              name: "secondary",
              description:
                "Frequent actions that are not the main one, such as save draft or edit.",
            },
            {
              name: "outline",
              description:
                "Neutral actions next to a main one, and in toolbars.",
            },
            {
              name: "ghost",
              description: "Low-emphasis actions: cancel, close, menu items.",
            },
            {
              name: "quiet",
              description:
                "The secondary actions of the chat: icon-colored text that turns to the foreground on hover.",
            },
            {
              name: "raised",
              description:
                "The raised button of chat requests and cards, with no border and a soft shadow.",
            },
            {
              name: "link",
              description: "Navigation inside a sentence or a row.",
            },
            {
              name: "destructive",
              description:
                "Delete or undo something that does not come back. Always with confirmation.",
            },
          ],
        },
        {
          name: "size",
          type: '"xs" | "compact" | "sm" | "default" | "lg" | "xl" | "icon-xs" | "icon-sm" | "icon" | "icon-lg"',
          default: '"default"',
          description:
            "Height and padding: `xs` is 24px, `compact` 28px, `sm` 32px, `default` 36px, `lg` 40px and `xl` 44px, the touch target for sign-in and other full-width actions. The `icon-*` sizes are square.",
        },
        {
          name: "onClick",
          type: "(event, details) => unknown",
          description:
            "Runs on press. Return a Promise to keep the button pending until it settles.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          default: '"Loading"',
          description:
            "What screen readers hear once the button has been pending for a second. Write it in the page's language.",
        },
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            "Swaps the element, such as an `a` or your router's `Link`, keeping the look and behavior.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Stops presses. A native button also leaves the tab order.",
        },
        {
          name: "focusableWhenDisabled",
          type: "boolean",
          description:
            "Keeps a disabled button in the tab order with `aria-disabled`. The pointer still passes through it, so a tooltip only opens from the keyboard: for one, use `hoverableWhenDisabled`.",
        },
        {
          name: "hoverableWhenDisabled",
          type: "boolean",
          default: "false",
          description:
            "For a disabled button whose `Tooltip` says why it is off. It keeps the button in the tab order, lets the pointer reach it so the tooltip opens on hover, and drops the variant's hover look. Presses still do nothing.",
        },
        {
          name: "type",
          type: '"button" | "submit" | "reset"',
          description: "What a native button does inside a form.",
        },
      ],
    },
  ],
  accessibility: [
    "Give every button a text label. An icon-only button needs an `aria-label`, or a `Tooltip` that names it.",
    "Enter and Space press a button. A button rendered as a link responds to Enter, like any link.",
    "While an async `onClick` runs, the button sets `aria-busy` and `aria-disabled`, keeps focus and ignores presses. After a second it announces `pendingAnnouncement` in a polite live region.",
    "Keep the label while it is pending and swap only the icon: a new name on the focused button is not reliably announced, and the width would shift.",
    "The focus ring is 3px wide with a 2px offset, and it shows on every variant.",
  ],
}
