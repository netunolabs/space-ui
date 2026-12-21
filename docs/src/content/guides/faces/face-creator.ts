import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "new-agent",
      title: "A new agent",
      description:
        "Until the person picks something, the face follows the name with `rollFaceRecipe`. The name is also the `seed`, so the suggestions belong to this agent; after the first pick the face stays put.",
    },
    {
      id: "one-pattern",
      title: "The workspace's pattern",
      description:
        "`styles` with a single pattern hides the pattern row, so every agent stays in the workspace's pattern; a face from another pattern still gets the row, to move it there. `hues` keeps the swatches and the suggestions to the colors on offer. A `value` that changes from outside, such as another agent's face, clears Undo, the locks and the faces kept per pattern.",
    },
    {
      id: "paintings",
      title: "Paintings",
      description:
        'With `paintings`, the `"painting"` look appears among the looks, and choosing it shows a row with one face per image. The recipe keeps the index, in `painting`.',
    },
  ],
  api: [
    {
      component: "FaceCreator",
      description:
        "A preview with the eight states, then the rows of the recipe: pattern, suggestions, one row per part, color, look and painting. A `div` that takes the div props; one column below 48rem.",
      props: [
        {
          name: "value",
          type: "FaceRecipe",
          required: true,
          description: "The face being built.",
        },
        {
          name: "onValueChange",
          type: "(recipe: FaceRecipe) => void",
          required: true,
          description:
            "Runs with a whole recipe on each pick, a suggestion or Undo. It always passes `parseFaceRecipe`.",
        },
        {
          name: "styles",
          type: "FaceStyle[]",
          default: "FACE_STYLES",
          description:
            "The patterns on offer. With more than one, a row of them switches the pattern and keeps the color; coming back finds the face left there.",
        },
        {
          name: "hues",
          type: "FaceHue[]",
          default: "FACE_HUES",
          description:
            "The colors on offer, as swatches with their names, and the only ones the suggestions use.",
        },
        {
          name: "paintings",
          type: "string[]",
          description:
            'Image URLs for the `"painting"` look. Without them, that look is not offered.',
        },
        {
          name: "seed",
          type: "string",
          default: '""',
          description:
            "Rolls the eight suggestions, such as the agent's name. Shuffle rolls them again; a locked part stays as it is in `value`.",
        },
        {
          name: "getLabel",
          type: "(key: string, value?) => string",
          default: "faceText",
          description:
            'Every text in the creator, for translation: `getLabel("shape")` names a row and `getLabel("shape", "disc")` names a value. The other keys are `"style"`, `"state"`, `"color"`, `"look"`, `"painting"`, `"suggestions"`, `"suggestion"`, `"shuffle"`, `"undo"` and `"lock"`: alone it is the tooltip, with a part the name of its button. Fall back to `faceText` for what you don\'t translate.',
        },
      ],
    },
  ],
  accessibility: [
    'Each row is a toolbar named by its heading, with one Tab stop: the arrows move between the options, and Enter or Space picks one. The chosen option has `aria-pressed="true"`.',
    'Each option is named by its row and value, such as "Shape: Disc"; the faces inside are decorative.',
    'The lock of each row is a toggle button, such as "Lock shape", with `aria-pressed`, and its tooltip says what it does.',
    "Undo is disabled when there is nothing to undo, and the state control of the preview is a radio group.",
  ],
}
