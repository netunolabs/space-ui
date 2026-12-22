import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "vertical",
      title: "Vertical",
      description:
        'In a flex row, `orientation="vertical"` takes the height of the tallest item.',
    },
  ],
  api: [
    {
      component: "Separator",
      props: [
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          description: "Which way the line runs.",
        },
        {
          name: "decorative",
          type: "boolean",
          default: "false",
          description:
            "Hides the line from screen readers, for one that is only visual.",
        },
      ],
    },
    {
      component: "SeparatorLabel",
      description:
        'A line on each side of its children, such as the "or" between two ways to do something.',
      props: [],
    },
  ],
  accessibility: [
    "`Separator` has the `separator` role and its orientation, and it never takes focus. With `decorative`, screen readers skip it.",
    "In `SeparatorLabel`, the text already says that the two sides are apart, so screen readers read the text and skip the lines.",
  ],
}
