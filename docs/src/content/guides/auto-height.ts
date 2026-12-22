import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "dialog-steps",
      title: "Steps in a dialog",
      description:
        "`DialogContent` has the height of its content, so with `AutoHeight` inside, the whole dialog shrinks from the form to the code and stays centered.",
    },
  ],
  api: [
    {
      component: "AutoHeight",
      description:
        "A `div` that measures its content. When the content gets taller or shorter, it animates from the old height to the new one. A change of width, such as resizing the window, applies at once.",
      props: [
        {
          name: "duration",
          type: "number",
          default: "260",
          description: "How long the animation takes, in ms.",
        },
      ],
    },
  ],
  accessibility: [
    'With reduced motion, from the system or from `data-motion="reduce"` on an ancestor, the height changes at once.',
    "The height is only set during the animation. At rest it is `auto` with nothing clipped, so zoomed text, focus rings and popovers inside it stay whole.",
    "It does not move focus or announce the change. When a step replaces another, focus the first field of the new one.",
  ],
}
