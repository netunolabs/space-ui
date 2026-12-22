import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "sign-in",
      title: "Sign-in form",
      description:
        "A sign-in screen from the parts of the kit: `raised` buttons in the `xl` size, aligned to the start, then `SeparatorLabel` and the email form. The icons and the ways to sign in are yours.",
    },
  ],
  api: [
    {
      component: "Card",
      description:
        "The surface: a column with 24px of padding and between the parts. Change both with `className`.",
      props: [],
    },
    {
      component: "CardHeader",
      description: "Groups the title and the description.",
      props: [],
    },
    {
      component: "CardTitle",
      props: [
        {
          name: "headingLevel",
          type: "1 | 2 | 3 | 4 | 5 | 6",
          description:
            "Renders an `h1` to `h6`. Without it, the title is a `div`, outside the outline of the page.",
        },
      ],
    },
    {
      component: "CardDescription",
      description: "A muted line under the title.",
      props: [],
    },
    {
      component: "CardContent",
      description: "The body. It has no layout of its own.",
      props: [],
    },
    {
      component: "CardFooter",
      description: "A row for the actions, which wraps when it gets narrow.",
      props: [],
    },
  ],
  accessibility: [
    "The card is a plain `div`. When it is a region of the page, pass `role` and `aria-labelledby`.",
    "Set `headingLevel` on the title of a card people navigate to, one level below the heading of its section.",
  ],
}
