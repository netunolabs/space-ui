import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "agent-states",
      title: "The state in the light",
      description:
        "`state` moves the light over the planet and the eyes with it: `think` turns the light around, `work` spins the planet and brings a moon, `done` closes the eyes in a smile, `error` turns to night with a red ring and `pause` dims everything. There is no badge, so the text beside the name says the state too.",
    },
    {
      id: "by-hand",
      title: "A world built by hand",
      description:
        "Pick `shape`, `terrain`, `orbit` and `eyes` from `FACE_PARTS.worlds`. `seed` places the craters, bands or dunes and tilts the planet, so two worlds with the same parts still differ.",
    },
    {
      id: "orbit-picker",
      title: "Picking the orbit",
      description:
        "Option buttons show the face as it would be with each orbit. They are `still`, so a grid of them draws once and only the face on top moves.",
    },
  ],
  api: [
    {
      component: "WorldFace",
      description:
        "A `span` with a small planet or moon drawn in WebGL2, with two eyes that light up on its night side. Every 3D face on the page shares one WebGL2 context. Other props go on the `span`.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"worlds">',
          required: true,
          description:
            '`{ v: 1, style: "worlds", look, color, seed, shape, terrain, orbit, eyes }`. `color` paints the planet and tints the tile; `look` is `"tile"` or `"free"`.',
        },
        {
          name: "recipe.shape",
          type: 'FacePartValue<"worlds", "shape">',
          required: true,
          description: "The outline of the planet.",
          values: [
            { name: "round", description: "A sphere." },
            { name: "flat", description: "Wider than tall." },
            { name: "tall", description: "An egg, narrower at the top." },
            { name: "asteroid", description: "A lumpy rock." },
            { name: "uneven", description: "Round with soft dents." },
            {
              name: "double",
              description: "A small moon fused to the top right.",
            },
          ],
        },
        {
          name: "recipe.terrain",
          type: 'FacePartValue<"worlds", "terrain">',
          required: true,
          description:
            "The marks on the surface, in a lighter tone of `color`. They turn with the planet.",
          values: [
            { name: "craters", description: "Round craters." },
            { name: "bands", description: "Bands, like a gas giant." },
            { name: "ocean", description: "Continents on an ocean." },
            { name: "cap", description: "A polar cap." },
            { name: "dunes", description: "Wavy dunes." },
            {
              name: "channel",
              description: "One long canal around the planet.",
            },
            { name: "storm", description: "Bands around a round storm." },
          ],
        },
        {
          name: "recipe.orbit",
          type: 'FacePartValue<"worlds", "orbit">',
          required: true,
          description:
            "What goes around the planet. A ring or moons make the planet smaller, so they fit.",
          values: [
            { name: "none", description: "Nothing, and the largest planet." },
            { name: "thin-ring", description: "A thin ring." },
            { name: "wide-ring", description: "A wide ring." },
            { name: "one-moon", description: "One moon." },
            { name: "two-moons", description: "Two moons of two sizes." },
          ],
        },
        {
          name: "recipe.eyes",
          type: 'FacePartValue<"worlds", "eyes">',
          required: true,
          description: "The shape of the two eyes.",
          values: [
            { name: "pill", description: "Upright capsules." },
            { name: "round", description: "Round dots." },
            { name: "big", description: "Large capsules." },
            { name: "tall", description: "Narrow and tall." },
            { name: "lid", description: "Half closed, under a flat lid." },
            { name: "small", description: "Small dots." },
            { name: "wide", description: "Capsules set far apart." },
          ],
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing.",
          values: [
            {
              name: "idle",
              description: "The planet turns slowly and the eyes wander.",
            },
            {
              name: "think",
              description: "The light circles the planet; the eyes look up.",
            },
            {
              name: "work",
              description: "The planet spins faster and a moon comes out.",
            },
            {
              name: "speak",
              description: "The light pulses like a voice.",
            },
            {
              name: "wait",
              description: "The planet tilts and the eyes open wide.",
            },
            {
              name: "done",
              description: "Smiling eyes and a small hop.",
            },
            {
              name: "error",
              description: "Night, slanted eyes and a red ring around it.",
            },
            {
              name: "pause",
              description: "Night, closed eyes and dim colors.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. At 40 or less the eyes grow, so they still read; from 80 up the eyes follow the pointer.",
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
    "The state is only in the drawing, with no badge: say it in words too, such as a line under the name.",
    'The motion stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`: the face draws the state once. It also pauses off screen and while the tab is hidden.',
    'Without WebGL2 the face gets `data-webgl="unavailable"` and shows a flat disc in its color, so the tile is never empty.',
  ],
}
