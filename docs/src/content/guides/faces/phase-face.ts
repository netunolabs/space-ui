import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "symbols",
      title: "Ten symbols",
      description:
        "`FACE_PARTS.phases.symbol` lists the symbols in the order the recipe keeps, and `faceLabel` names each one. With `still`, a grid of options holds one frame.",
    },
    {
      id: "looks",
      title: "Four looks",
      description:
        'The `look` in the recipe: `"soft"` for lists and chat, `"color"` and `"black"` for more contrast, and `"painting"` over the image in `painting`. `"black"` turns white in the dark theme.',
    },
    {
      id: "saved-recipe",
      title: "A saved face, or one from the name",
      description:
        '`parseFaceRecipe` checks a recipe read from storage and returns `undefined` when it is broken or from another version. Fall back to `rollFaceRecipe("phases", name)`, which gives the same face for the same name.',
    },
  ],
  api: [
    {
      component: "PhaseFace",
      description:
        "A `span` with a celestial body drawn in SVG: a disc, a cut and a second tone. A shade, a quarter turn and a beat show the agent's state.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"phases">',
          required: true,
          description:
            '`{ v: 1, style: "phases", look, color, seed, symbol, angle, variant }`. `angle` turns the symbol by -40, 0, 40 or 140 degrees, and `variant` picks one of its versions, up to `PHASE_VARIANTS[symbol]`.',
          values: [
            {
              name: "half-light",
              description:
                "A disc lit on one side, the rest in the second tone.",
            },
            {
              name: "ring",
              description:
                "A planet with a ring that crosses in front of it. It leans a little less at -40.",
            },
            { name: "bands", description: "A disc cut by straight bands." },
            {
              name: "pair",
              description: "Two halves set apart.",
            },
            { name: "tide", description: "A disc cut by two waves." },
            {
              name: "eclipse",
              description: "A thick ring with a small moon inside.",
            },
            { name: "echoes", description: "A small disc with two arcs." },
            {
              name: "horizon",
              description: "A half disc over two lines.",
            },
            {
              name: "crescent",
              description: "A crescent with a moon in its hollow.",
            },
            {
              name: "orbit",
              description: "A small disc in an open orbit, with a moon on it.",
            },
          ],
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing.",
          values: [
            { name: "idle", description: "The drawing rests." },
            {
              name: "think",
              description: "A shade passes over the drawing, side to side.",
            },
            {
              name: "work",
              description: "The drawing turns a quarter at a time.",
            },
            {
              name: "speak",
              description:
                "The moon, the ring, the arcs or the second half beat like a voice. Bands and tide have none, so they rest.",
            },
            {
              name: "wait",
              description: "A badge: the agent needs the person.",
            },
            { name: "done", description: "A badge: the task is finished." },
            {
              name: "error",
              description:
                "The drawing splits along the 40° line, with a badge.",
            },
            {
              name: "pause",
              description: "The drawing fades and loses its color.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. The drawing is the same at every size, and the badge hides at 16 or less.",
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
            "One frame with no motion, for option buttons and long lists. A still `think` keeps the shade over half the drawing.",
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
    "The state is shown only by motion, a split and a badge: write it in words as well, such as a line under the name.",
    'The motion stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
  ],
}
