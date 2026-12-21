import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "agent-list",
      title: "The state in a list",
      description:
        "In a list row the eyes and the mouth follow `state`, and `wait`, `done` and `error` add a badge. The face only adds color and motion: the text next to the name says what is going on.",
    },
    {
      id: "by-hand",
      title: "A person by hand",
      description:
        'Every part of the recipe is a choice: `head`, `hair`, `beard`, `glasses`, `collar`, `skin` (1 to 5), `shirt`, `grey` hair and `cheeks`. `look: "color"` sets the person on a stronger tint of `color`, for a profile or an empty conversation.',
    },
    {
      id: "sizes",
      title: "Sizes by place",
      description:
        "40px beside the name in a header and 16px inside a sentence. At 24px or less the lines get thicker and the brows, the nose and the cheeks go, so the face still reads.",
    },
  ],
  api: [
    {
      component: "PersonFace",
      description:
        "A `span` with a line-art bust drawn in SVG. The hair, the beard, the glasses, the collar and the skin make the person; the eyes, the brows and the mouth show the state.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"people">',
          required: true,
          description:
            '`{ v: 1, style: "people", look, color, seed, head, hair, beard, glasses, collar, skin, shirt, grey, cheeks }`. `color` tints the tile, `seed` staggers the blinking, and `look` is `"soft"` or `"color"`. `rollFaceRecipe("people", name)` gives a new agent a whole recipe.',
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "What the agent is doing.",
          values: [
            { name: "idle", description: "Open eyes that blink now and then." },
            {
              name: "think",
              description: "The eyes look up to one side and a brow lifts.",
            },
            {
              name: "work",
              description: "The eyes narrow and look down, and the brows drop.",
            },
            { name: "speak", description: "The mouth opens and closes." },
            {
              name: "wait",
              description:
                "Raised brows and a badge: the agent needs the person.",
            },
            {
              name: "done",
              description: "Smiling eyes and mouth, and a badge.",
            },
            {
              name: "error",
              description: "Tilted brows, a frown and a badge.",
            },
            {
              name: "pause",
              description: "Closed eyes and faded colors.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. At 24 or less the drawing drops its finer lines; at 16 or less the badge hides.",
        },
        {
          name: "still",
          type: "boolean",
          description:
            "One frame with no blinking or talking, for option buttons and long lists.",
        },
        {
          name: "label",
          type: "string",
          description:
            "The agent's name for screen readers, when no text next to the face says it. Without it the face is decorative.",
        },
      ],
    },
  ],
  accessibility: [
    "By default the face is decorative, with `aria-hidden`, and the agent's name goes in text beside it. With `label` it is an image with that name.",
    "The state is only a change in the eyes and the mouth and a badge on `wait`, `done` and `error`: say it in words too, such as a line under the name.",
    'The blinking and the talking mouth stop with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
  ],
}
