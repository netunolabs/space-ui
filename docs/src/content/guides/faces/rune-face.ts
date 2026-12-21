import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "sign-picker",
      title: "Picking a sign",
      description:
        "`RuneGlyph` draws only the sign, in the text color, so a grid of all `RUNE_COUNT` signs stays light. `FACE_PARTS.runes.sign` lists them in the order the recipe keeps.",
    },
    {
      id: "states",
      title: "The states",
      description:
        "Thinking draws the strokes one by one, working runs a dash along them and replying makes them beat. The other states hold still: a badge, a split along the 40° line or a fade.",
    },
    {
      id: "sizes",
      title: "Sizes by place",
      description:
        "At 24px or less the sign grows to fill more of the tile, so it still reads in a sidebar. At 16px the badge hides: say the state in words beside the name.",
    },
  ],
  api: [
    {
      component: "RuneFace",
      description:
        "A `span` with a sign drawn in SVG, made of upright stems and strokes at 40°. The strokes light up to show the agent's state. Other props go on the `span`.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"runes">',
          required: true,
          description:
            '`{ v: 1, style: "runes", look, color, seed, sign }`. `sign` is the index of one of the `RUNE_COUNT` signs, from 0.',
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing.",
          values: [
            { name: "idle", description: "The sign rests." },
            {
              name: "think",
              description:
                "The sign fades and its strokes draw one by one, then erase.",
            },
            {
              name: "work",
              description: "A short dash runs along each stroke in turn.",
            },
            {
              name: "speak",
              description: "The strokes beat one after another, like a voice.",
            },
            {
              name: "wait",
              description: "A badge: the agent needs the person.",
            },
            { name: "done", description: "A badge: the task is finished." },
            {
              name: "error",
              description: "The sign splits along the 40° line, with a badge.",
            },
            {
              name: "pause",
              description: "The sign fades and loses its color.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. At 24 or less the sign grows inside the tile, and at 16 or less the badge hides.",
        },
        {
          name: "painting",
          type: "string",
          description:
            'The image URL under the `"painting"` look, such as a landscape from the app\'s gallery.',
        },
        {
          name: "still",
          type: "boolean",
          description:
            "One frame with no motion, for option buttons and long lists. A still `think` or `speak` shows the whole sign lit, and a still `work` lights the start of each stroke.",
        },
        {
          name: "label",
          type: "string",
          description:
            "Names the face for screen readers. Without it the face is decorative.",
        },
      ],
    },
    {
      component: "RuneGlyph",
      description:
        "An `svg` with only the sign, filled with `currentColor` and no tile: for a grid of signs to pick from. It fills its parent, and other props go on the `svg`.",
      props: [
        {
          name: "sign",
          type: "number",
          required: true,
          description: "The index of the sign, the same as `recipe.sign`.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `svg`, such as a size or a text color. It is `block size-full` by default.",
        },
      ],
    },
  ],
  accessibility: [
    "The face has `aria-hidden` by default: put the agent's name in text beside it. With `label`, it becomes an image with that name.",
    "`RuneGlyph` is always `aria-hidden`: give the button around it a name, such as `aria-label` with the sign's number.",
    "The state is shown only by motion, a split and a badge: write it in words as well, such as a line under the name.",
    'The motion stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
  ],
}
