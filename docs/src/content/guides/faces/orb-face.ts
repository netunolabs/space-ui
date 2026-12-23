import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "states",
      title: "The state in the motion",
      description:
        "`state` sets how fast the colors turn and how the orb breathes: `think` and `work` speed up, `wait` and `error` slow down, `done` brightens and `pause` stops and turns grey. Say the state in words next to it as well.",
    },
    {
      id: "looks",
      title: "On a tile, round or square",
      description:
        'The `look` in the recipe: `"tile"` sits the orb on a tile tinted with its main color, for lists and headers; `"free"` drops the tile and lets the orb fill the box, for a large face on an empty screen; `"square"` fills a square with rounded corners.',
    },
    {
      id: "from-a-name",
      title: "A face from the agent's name",
      description:
        '`rollFaceRecipe("orbs", name)` gives a new agent its three colors, the same on every screen. Save the recipe with the agent, so a later rename keeps the face.',
    },
  ],
  api: [
    {
      component: "OrbFace",
      description:
        "A `span` with a sphere of three colors turning inside, and no features. The pace, the breathing and the glow show the agent's state.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"orbs">',
          required: true,
          description:
            '`{ v: 1, style: "orbs", look, color, second, third, seed }`. `color` is the main color and tints the tile, `second` and `third` turn inside it, and `seed` places the blobs and staggers the motion. `look` is `"tile"`, `"free"` or `"square"`.',
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing.",
          values: [
            { name: "idle", description: "The colors turn slowly." },
            {
              name: "think",
              description: "They turn faster and the orb breathes.",
            },
            { name: "work", description: "The fastest turn." },
            { name: "speak", description: "The orb pulses like a voice." },
            {
              name: "wait",
              description:
                "A slow turn, a slow breath and a badge: the agent needs the person.",
            },
            {
              name: "done",
              description: "Brighter colors, a calmer turn and a badge.",
            },
            {
              name: "error",
              description: "Duller colors, the slowest turn and a badge.",
            },
            {
              name: "pause",
              description: "The turn stops and the orb turns almost grey.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. At 16 or less the blobs blur less, so the colors still read, and the badge hides.",
        },
        {
          name: "still",
          type: "boolean",
          description:
            "One frame with no motion, for option buttons and long lists.",
        },
        {
          name: "label",
          type: "string",
          description:
            "Names the face for screen readers. Without it the face is decorative.",
        },
      ],
    },
  ],
  accessibility: [
    "The face has `aria-hidden` by default: put the agent's name in text beside it. With `label`, it becomes an image with that name.",
    "The state is only motion, color and a badge on `wait`, `done` and `error`: say it in words too, such as a line under the name.",
    'The motion stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
  ],
}
