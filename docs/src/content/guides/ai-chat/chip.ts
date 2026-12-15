import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "feedback-reasons",
      title: "Reasons in a feedback form",
      description:
        "With `pressed` and `onPressedChange`, each chip is a toggle: a check comes in when it is on. The send button waits for at least one reason.",
    },
    {
      id: "choice-limit",
      title: "A limit on choices",
      description:
        "`onClick` runs before the toggle, and `event.preventDefault()` there stops it. Here a third audience does not turn on, and a polite note names it and says why; the name changes the text, so a try on another chip is read again.",
    },
  ],
  api: [
    {
      component: "Chip",
      description:
        "A 28px pill `Button` for a choice. It takes the props of `Button` except `variant` and `size`.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description: "The text of the choice.",
        },
        {
          name: "icon",
          type: "Icon",
          description:
            "A Tabler icon on the left, in the icon color, such as the arrow of a suggestion.",
        },
        {
          name: "pressed",
          type: "boolean",
          description:
            "Makes the chip a toggle with `aria-pressed`. When on, a check takes the place of the icon.",
        },
        {
          name: "onPressedChange",
          type: "(pressed: boolean) => void",
          description:
            "Runs with the new value after `onClick`, unless `onClick` called `event.preventDefault()`. It needs `pressed`.",
        },
        {
          name: "pending",
          type: "boolean",
          default: "false",
          description:
            "The choice is being sent: a spinner takes the place of the icon, the chip gets `aria-busy` and `aria-disabled`, and presses do not reach `onClick`.",
        },
        {
          name: "onClick",
          type: "(event, details) => void",
          description:
            "Runs on each press, before the toggle. Call `event.preventDefault()` to keep `pressed` as it is.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Turns the chip off, such as the other suggestions while one is sent.",
        },
        {
          name: "focusableWhenDisabled",
          type: "boolean",
          description:
            "Keeps a `disabled` chip in the Tab order, so the focus does not jump while the choice is sent.",
        },
      ],
    },
  ],
  accessibility: [
    "The chip is a native `button`: Tab reaches it, and Enter and Space press it.",
    "With `pressed`, screen readers hear it as a toggle button, on or off, through `aria-pressed`.",
    "`pending` sets `aria-busy` and `aria-disabled` without leaving the Tab order, so the focus stays on the chip while the choice is sent.",
    "The icon, the check and the spinner are hidden from screen readers: the name is the text of the chip.",
    "With reduced motion, the colors change at once on hover and press, without the 120ms transition.",
  ],
}
