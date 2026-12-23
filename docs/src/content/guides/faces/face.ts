import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "saved-recipe",
      title: "A saved face",
      description:
        "Keep the recipe with the agent, as JSON. `parseFaceRecipe` checks it when you read it back and returns `undefined` for a broken one or one from another version; fall back to `rollFaceRecipe(style, name)`.",
    },
    {
      id: "from-the-name",
      title: "A face from the name",
      description:
        "`rollFaceRecipe` with the agent's name gives every new agent a face in the workspace's pattern before anyone opens the creator. Each pattern gives the name its own face, the same on any screen.",
    },
    {
      id: "status-row",
      title: "The state beside the name",
      description:
        "`state` moves the face while the agent works, and on the flat patterns `wait`, `done` and `error` add a dot in the corner. The face only adds motion: the row still says the state in words.",
    },
  ],
  api: [
    {
      component: "Face",
      description:
        "Draws any recipe: `recipe.style` picks the pattern (`MaskFace`, `RuneFace`, `PhaseFace`, `PersonFace`, `OrbFace`, `PlanetFace`, `WorldFace`, `VisorFace` or `NativeFace`), and the props go to it. A `span` that takes the span props.",
      props: [
        {
          name: "recipe",
          type: "FaceRecipe",
          required: true,
          description:
            "The face: `v`, `style`, `look`, `color`, `seed`, an optional `painting` and the parts of its pattern, listed in `FACE_PARTS[style]`.",
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description:
            "What the agent is doing. Every pattern moves differently, with the same meaning. The flat patterns add a dot on `wait`, `done` and `error`; the 3D ones show it in the drawing only.",
          values: [
            { name: "idle", description: "Nothing running." },
            { name: "think", description: "Working something out." },
            { name: "work", description: "Running a task." },
            { name: "speak", description: "Writing a reply." },
            {
              name: "wait",
              description: "Waiting for a person.",
            },
            { name: "done", description: "Finished." },
            { name: "error", description: "Something failed." },
            { name: "pause", description: "Stopped by a person: faded." },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels. Each pattern adapts its drawing to small sizes, as its page says; on the flat patterns the dot hides at 16 or less.",
        },
        {
          name: "painting",
          type: "string",
          description:
            'Image URL for the `"painting"` look, such as one from the app\'s gallery. `recipe.painting` is the index the person chose.',
        },
        {
          name: "still",
          type: "boolean",
          description:
            "One frame, no motion: for option buttons and long lists.",
        },
        {
          name: "label",
          type: "string",
          description:
            'Names the face for screen readers, as `role="img"`. Without it the face is decorative.',
        },
      ],
    },
    {
      component: "rollFaceRecipe",
      description:
        'A function, not a component: `rollFaceRecipe(style, seed, options?)` returns a whole recipe. A recipe is plain JSON, such as `{ "v": 1, "style": "masks", "look": "soft", "color": "saturn", "seed": 52, "shape": "half", "facet": "diagonal-high", "eyes": "cut" }`.',
      props: [
        {
          name: "style",
          type: "FaceStyle",
          required: true,
          description: "The pattern of the new face.",
          values: [
            { name: "masks", description: "A shape with two straight cuts." },
            { name: "runes", description: "A sign from its own alphabet." },
            { name: "phases", description: "A disc and a cut." },
            { name: "people", description: "A line portrait." },
            { name: "orbs", description: "A sphere of three colors." },
            { name: "worlds", description: "A small planet with two eyes." },
            { name: "visors", description: "An astronaut helmet." },
            { name: "natives", description: "A creature of terrain." },
            { name: "planets", description: "A flat planet of one color." },
          ],
        },
        {
          name: "seed",
          type: "number | string",
          required: true,
          description:
            "A number, or a text such as the agent's name, which `faceSeed` turns into one. The same seed gives the same face.",
        },
        {
          name: "options",
          type: "{ look?, hues?, lock?, keep? }",
          description:
            "`look` sets the look (the pattern's first by default), `hues` limits the colors (a rule that needs more than the list has, such as the orbs' three different colors, reaches past it), and `lock` lists the parts, `color` or `look` taken from `keep` instead of rolled.",
        },
      ],
    },
    {
      component: "parseFaceRecipe",
      description:
        "A function, not a component: `parseFaceRecipe(value)` returns the recipe when every field is valid, or `undefined`.",
      props: [
        {
          name: "value",
          type: "unknown",
          required: true,
          description:
            "What you read back, such as `JSON.parse` of the stored text. A phase `variant` must exist for its symbol.",
        },
      ],
    },
    {
      component: "faceText",
      description:
        'A function, not a component: the English text of `FaceCreator` and `FacePicker`. `faceText("state", "wait")` is "Waiting for you"; wrap it in your own `getLabel` to translate.',
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          description:
            'A part, such as `"shape"`, or a word of the builders: `"style"`, `"state"`, `"color"`, `"look"`, `"painting"`, `"about"`, `"lock"`, `"suggestions"`, `"suggestion"`, `"shuffle"` or `"undo"`.',
        },
        {
          name: "value",
          type: "string | number | boolean",
          description:
            "A value of that key, to name it: without it, the text names the key itself.",
        },
      ],
    },
  ],
  accessibility: [
    'A face is decorative, with `aria-hidden`: put the agent\'s name in text beside it. With `label` it becomes `role="img"` with that name, for a face alone.',
    "The state is motion, and on the flat patterns a colored dot, so say it in words too, such as a line under the name.",
    'Motion stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
  ],
}
