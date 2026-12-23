import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "states",
      title: "The state in the turn",
      description:
        "`state` turns the planet: on `think` the shadow goes around, on `work` the craters go too, and on `speak` and `wait` the planet pulses and breathes. Say the state in words next to it as well.",
    },
    {
      id: "looks",
      title: "On a tile, round or square",
      description:
        'The `look` in the recipe: `"tile"` sits the planet on a tile tinted with its color, `"free"` is the circle alone and `"square"` fills a square with rounded corners.',
    },
    {
      id: "from-a-name",
      title: "A face from the agent's name",
      description:
        '`rollFaceRecipe("planets", name)` gives a new agent its color, shadow and craters, the same on every screen. Pass `{ look: "square" }` as the third argument to choose the shape for everyone.',
    },
  ],
  api: [
    {
      component: "PlanetFace",
      description:
        "A `span` with a flat planet of one color, drawn in SVG, with no features. The light, the turn and the badge show the agent's state.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"planets">',
          required: true,
          description:
            '`{ v: 1, style: "planets", look, color, shade, craters, seed }`. `color` paints the planet and tints the tile, and `seed` staggers the motion. `look` is `"tile"`, `"free"` or `"square"`; `shade` is `"crescent"`, `"thin"`, `"half"` or `"none"`; `craters` is `"pair"`, `"trio"`, `"single"` or `"none"`.',
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing.",
          values: [
            { name: "idle", description: "The planet is still." },
            { name: "think", description: "The shadow turns." },
            { name: "work", description: "The shadow and the craters turn." },
            { name: "speak", description: "The planet pulses like a voice." },
            {
              name: "wait",
              description:
                "A slow breath and a badge: the agent needs the person.",
            },
            { name: "done", description: "Brighter colors and a badge." },
            { name: "error", description: "Duller colors and a badge." },
            {
              name: "pause",
              description: "The motion stops and the planet fades.",
            },
          ],
        },
        {
          name: "still",
          type: "boolean",
          description:
            "Draws one frame and does not move, for option buttons and long lists.",
        },
        {
          name: "label",
          type: "string",
          description:
            "The face's name for screen readers. Without it, the face is decorative.",
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. At 16 or less the badge hides.",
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
