import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "agent-states",
      title: "The state on the glass",
      description:
        "`state` moves the head and the eyes behind the glass: `think` sweeps a glint across it, `wait` tilts the head and opens the eyes wide, `done` turns the eyes into a smile, `error` makes them red and slanted and `pause` closes them. With no badge, the line under the name says the state in words.",
    },
    {
      id: "by-hand",
      title: "A helmet built by hand",
      description:
        "Pick `helmet`, `visor` and `eyes` from `FACE_PARTS.visors`. The helmet takes `color` and the glass a dark shade of it, so one color is enough for the whole face.",
    },
    {
      id: "visor-picker",
      title: "Picking the visor",
      description:
        "Each option shows the same agent with another visor. The options are `still`, so the grid draws once while the face above keeps moving.",
    },
  ],
  api: [
    {
      component: "VisorFace",
      description:
        "A `span` with an astronaut helmet drawn in WebGL2: the face is its dark glass, with two eyes of light. All the 3D faces on a page draw through one shared WebGL2 context. Other props go on the `span`.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"visors">',
          required: true,
          description:
            '`{ v: 1, style: "visors", look, color, seed, helmet, visor, eyes }`. `color` paints the helmet, shades the glass and tints the tile; `look` is `"tile"` or `"free"`.',
        },
        {
          name: "recipe.helmet",
          type: 'FacePartValue<"visors", "helmet">',
          required: true,
          description: "The outline of the helmet.",
          values: [
            {
              name: "classic",
              description: "Rounded, a little squarer than a ball.",
            },
            { name: "cube", description: "A box with soft corners." },
            { name: "capsule", description: "Tall and narrow." },
            { name: "wide", description: "Low and broad." },
            { name: "round", description: "A ball." },
          ],
        },
        {
          name: "recipe.visor",
          type: 'FacePartValue<"visors", "visor">',
          required: true,
          description: "The shape of the glass on the front.",
          values: [
            { name: "wide", description: "A broad window with round corners." },
            { name: "porthole", description: "A round window." },
            { name: "slit", description: "A low band across the face." },
            { name: "square", description: "A square window." },
            {
              name: "bubble",
              description: "Glass over almost the whole front.",
            },
          ],
        },
        {
          name: "recipe.eyes",
          type: 'FacePartValue<"visors", "eyes">',
          required: true,
          description: "The two lights behind the glass.",
          values: [
            { name: "high", description: "Tall capsules." },
            { name: "round", description: "Capsules set close together." },
            { name: "dots", description: "Small round dots." },
            { name: "dashes", description: "Short flat dashes." },
            { name: "thin", description: "Narrow capsules, close together." },
            { name: "wide", description: "Capsules set far apart." },
            { name: "big", description: "Large capsules." },
            { name: "lidded", description: "Half closed, under a flat lid." },
          ],
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description:
            "What the agent is doing, shown by the head and the eyes.",
          values: [
            { name: "idle", description: "The eyes look around and blink." },
            {
              name: "think",
              description: "A glint sweeps the glass while the eyes look up.",
            },
            { name: "work", description: "The eyes look down at the task." },
            {
              name: "speak",
              description: "The glass and the eyes pulse like a voice.",
            },
            {
              name: "wait",
              description: "The head tilts and the eyes open wide.",
            },
            { name: "done", description: "Smiling eyes and a small hop." },
            {
              name: "error",
              description: "Red, slanted eyes on a reddish glass.",
            },
            {
              name: "pause",
              description: "Closed eyes, the head down and dim colors.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "The side in pixels. At 40 or less the eyes get bigger and farther apart; from 80 up they follow the pointer.",
        },
        {
          name: "still",
          type: "boolean",
          description:
            "Draws the state once and holds it, for option buttons and long lists.",
        },
        {
          name: "label",
          type: "string",
          description:
            "The name screen readers say for the face, when no text sits beside it.",
        },
      ],
    },
  ],
  accessibility: [
    "By default the face is `aria-hidden`, so the agent's name belongs in text next to it. With `label` it becomes an image named by that text.",
    "The state lives only in the drawing, with no badge: write it in words as well, such as a status under the name.",
    'Motion stops with the system setting for reduced motion, with `data-motion="reduce"` on a parent and with `still`; the face then draws the state once. It also rests off screen and in a hidden tab.',
    'Where WebGL2 is missing, the face gets `data-webgl="unavailable"` and a flat disc in its color, so the tile never looks empty.',
  ],
}
