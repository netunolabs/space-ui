import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "initials",
      title: "From a name to initials",
      description:
        'Type a name: the avatar takes the first letter of the first and of the last word, so "Beatriz Couto Lima" becomes "BL". A single word gives one letter, unless it has only two, as "Lu" gives "LU". An `@` in front is skipped. `initials={1}` keeps only the first letter.',
    },
    {
      id: "tones",
      title: "Neutral, tinted or brand",
      description:
        "With no color, the avatar is neutral, for the team. `hue` tints it with 18% of an agent's color, for the client's account; `tone=\"brand\"` fills it and turns the letter white, in the Uranus blue when there is no `hue`.",
    },
    {
      id: "stack",
      title: "A group of people",
      description:
        "Overlap the avatars with a negative space and a ring in the background color. Since they are hidden from screen readers, the names go in text, here visually hidden after the sentence.",
    },
    {
      id: "photo-or-face",
      title: "A photo or a face",
      description:
        "`image` shows the photo, with the initials while it loads and if it fails. `face` takes its place, such as an `OrbFace` for who has not sent a photo.",
    },
  ],
  api: [
    {
      component: "PersonAvatar",
      description:
        "A `span` with the photo, a face or the initials. It is decorative: the person's name always goes beside it.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "The full name or the handle. The avatar shows its initials, in upper case.",
        },
        {
          name: "image",
          type: "string",
          description:
            "The photo's URL. The initials show while it loads and if it fails.",
        },
        {
          name: "face",
          type: "ReactNode",
          description:
            "Drawn in place of the photo and the initials, such as an `OrbFace` of the same size. It fills the box and is clipped to it.",
        },
        {
          name: "size",
          type: "14 | 16 | 20 | 24 | 28 | 32 | 40",
          default: "16",
          description:
            "The size in pixels. The letters go from 8 to 16px, 1px larger in `brand` at 14 and 16.",
        },
        {
          name: "initials",
          type: "1 | 2",
          default: "2",
          description:
            'How many letters. `1` keeps the first one: "Ana Ribeiro" becomes "A".',
        },
        {
          name: "shape",
          type: '"circle" | "square"',
          default: '"circle"',
          description: "The outline.",
          values: [
            { name: "circle", description: "A person." },
            {
              name: "square",
              description: "The fallback logo of a brand without an image.",
            },
          ],
        },
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          description:
            "An agent's color. With it, the tone becomes `tint` unless you set `tone`.",
        },
        {
          name: "tone",
          type: '"neutral" | "tint" | "brand"',
          description:
            "How the color fills the avatar. Without it, `tint` when there is a `hue` and `neutral` otherwise.",
          values: [
            {
              name: "neutral",
              description: "Gray, for the people of the team.",
            },
            {
              name: "tint",
              description:
                "18% of the `hue` over the background, with a thin ring, for the client's account.",
            },
            {
              name: "brand",
              description:
                "The full color with a white letter, for a brand. Without `hue`, the Uranus blue.",
            },
          ],
        },
      ],
    },
  ],
  accessibility: [
    "The avatar has `aria-hidden`: screen readers skip the initials, so the person's name has to be in text next to it.",
    "In a group of avatars with no names in view, put the names in visually hidden text, as in the group example.",
    "The letter color follows the tone: the muted foreground on gray, the foreground on the tint and white on the full color of `brand`.",
  ],
}
