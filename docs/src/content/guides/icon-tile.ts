import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "sizes",
      title: "The three sizes",
      description:
        "20px beside a name, 36px in a row or a card and 48px at the top of a page. The icon and the corners scale along.",
    },
    {
      id: "emoji",
      title: "With an emoji",
      description:
        "The tile takes any child. An emoji picked by the person sits on the tint of the color they chose.",
    },
  ],
  api: [
    {
      component: "IconTile",
      description: "A `span` with an icon or an emoji on a tint of one color.",
      props: [
        {
          name: "hue",
          type: '"graphite" | "uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          default: '"graphite"',
          description:
            "The color of the tint and of the icon. `graphite` is gray and follows the theme.",
        },
        {
          name: "size",
          type: '"sm" | "md" | "lg"',
          default: '"sm"',
          description: "The size of the box.",
          values: [
            { name: "sm", description: "20px, beside a name." },
            { name: "md", description: "36px, in a row or a card." },
            { name: "lg", description: "48px, at the top of a page." },
          ],
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The icon or the emoji. An icon takes the size and the color of the tile.",
        },
      ],
    },
  ],
  accessibility: [
    "The tile has `aria-hidden`: the name of what it stands for goes in text beside it.",
    "The color only helps to find the item again: never let it be the only difference between two of them.",
  ],
}
