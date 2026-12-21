import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "eyes-picker",
      title: "Picking the eyes",
      description:
        "`FACE_PARTS.masks.eyes` lists the eyes in the order the recipe keeps, and `faceLabel` names each one. The options are `still`, so only the face on top moves.",
    },
    {
      id: "sidebar",
      title: "In the sidebar",
      description:
        'At 20px each agent shows its `state`, and the word beside the name says it too. On a gray panel, `--face-ring` paints the badge\'s ring in the panel color. `rollFaceRecipe("masks", name)` gives each agent a face from its name.',
    },
    {
      id: "stack",
      title: "Faces without text",
      description:
        'In a stack nobody reads the names, so each face takes a `label` and becomes an image with that name. Here they use the `"color"` look.',
    },
  ],
  api: [
    {
      component: "MaskFace",
      description:
        "A `span` with a mask drawn in SVG: a full shape, an optional facet in a second tone and two eye cut-outs. Only the eyes move. Other props go on the `span`.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"masks">',
          required: true,
          description:
            '`{ v: 1, style: "masks", look, color, seed, shape, facet, eyes }`. `seed` staggers the blink, so a team never blinks at once.',
        },
        {
          name: "recipe.shape",
          type: 'FacePartValue<"masks", "shape">',
          required: true,
          description: "The outline of the face.",
          values: [
            { name: "shield", description: "Square on top, pointed below." },
            { name: "disc", description: "A full circle." },
            {
              name: "leaf",
              description:
                "Round on two opposite corners, square on the others.",
            },
            { name: "arch", description: "A dome on a flat base." },
            { name: "block", description: "A square with round corners." },
            {
              name: "drop",
              description: "Round except for the top left corner.",
            },
            {
              name: "sail",
              description: "A curve on the top left, square elsewhere.",
            },
            {
              name: "half",
              description:
                "Square on the left, round on the right. The eyes move left to stay centered.",
            },
          ],
        },
        {
          name: "recipe.facet",
          type: 'FacePartValue<"masks", "facet">',
          required: true,
          description:
            "The area drawn in the second tone. The shape gives up that area, so the tone stays even over a painting.",
          values: [
            { name: "none", description: "One tone." },
            { name: "side", description: "The right half." },
            {
              name: "diagonal",
              description: "Below a line that rises to the right.",
            },
            {
              name: "diagonal-high",
              description: "A small corner on the top left.",
            },
            { name: "top", description: "A band across the top." },
            { name: "base", description: "A band across the bottom." },
          ],
        },
        {
          name: "recipe.eyes",
          type: 'FacePartValue<"masks", "eyes">',
          required: true,
          description:
            "The cut-outs, where the tile shows through. `rollFaceRecipe` never picks `dot`: choose it by hand.",
          values: [
            { name: "slit", description: "Two tall bars." },
            { name: "dash", description: "Two wide bars." },
            { name: "cut", description: "Two bars leaning 40°." },
            { name: "visor", description: "One band across the face." },
            { name: "odd", description: "One tall bar and one short." },
            { name: "dot", description: "Two round dots." },
            { name: "close", description: "Two tall bars close together." },
          ],
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing. Only the eyes change.",
          values: [
            {
              name: "idle",
              description: "The eyes blink every few seconds.",
            },
            {
              name: "think",
              description: "The eyes look up to one side, then the other.",
            },
            {
              name: "work",
              description: "Half-closed eyes scan from side to side.",
            },
            {
              name: "speak",
              description: "The eyes open and close in turn, like a voice.",
            },
            {
              name: "wait",
              description: "Wide eyes and a badge: the agent needs the person.",
            },
            {
              name: "done",
              description:
                "Wide, squinting eyes and a badge: the task is finished.",
            },
            {
              name: "error",
              description:
                "Narrowed eyes, a badge and the face split along the 40° line.",
            },
            {
              name: "pause",
              description:
                "Closed eyes, and the face fades and loses its color.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "The side of the square, in pixels. Masks keep one drawing from 16 to 96, and the badge goes away at 16 or less.",
        },
        {
          name: "painting",
          type: "string",
          description:
            'With the `"painting"` look, the image behind the mask, such as one from the app\'s gallery. The ink turns white and the facet see-through.',
        },
        {
          name: "still",
          type: "boolean",
          description:
            "Holds the eyes open and still, for option buttons and long lists.",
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
    "The face has `aria-hidden` by default: put the agent's name in text beside it. With `label`, it becomes an image with that name.",
    "The state is shown only by the eyes, a split and a badge: write it in words as well, such as a status next to the name.",
    'The eyes stop with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
    "The eyes are holes in the shape, so they always take the tile's color and keep the same contrast in every look and theme.",
  ],
}
