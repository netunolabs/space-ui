import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "workspace-settings",
      title: "In the workspace settings",
      description:
        "Inside a `Field`, its label names the group. Keep the choice in your state and save it with the form; new agents then roll their faces in that pattern with `rollFaceRecipe`.",
    },
    {
      id: "some-patterns",
      title: "Fewer patterns, with paintings",
      description:
        '`styles` lists the patterns on offer, in that order. With `paintings`, the flat patterns also offer the `"painting"` look, and its previews use the first image.',
    },
    {
      id: "preview-state",
      title: "Previews in a state",
      description:
        '`state` sets the state of every preview, such as `"wait"`; the flat patterns add its dot. The previews are `still` frames, so a long list of them stays light.',
    },
  ],
  api: [
    {
      component: "FacePicker",
      description:
        "A radio group of patterns, each with its name, a line about it and four of its faces; the chosen one shows its looks in a segmented control. Takes the props of `RadioGroup`.",
      props: [
        {
          name: "value",
          type: "{ style: FaceStyle; look: FaceLook }",
          required: true,
          description: "The pattern and the look of the workspace.",
        },
        {
          name: "onValueChange",
          type: "(value: { style, look }) => void",
          required: true,
          description:
            "Runs with the new pair. Another pattern keeps the look when it has it, and takes its first look when it doesn't.",
        },
        {
          name: "styles",
          type: "FaceStyle[]",
          default: "FACE_STYLES",
          description: "The patterns on offer, in this order.",
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description: "The state the preview faces show.",
        },
        {
          name: "paintings",
          type: "string[]",
          description:
            'Image URLs for the `"painting"` look. Without them, that look is not offered.',
        },
        {
          name: "getLabel",
          type: "(key: string, value?) => string",
          default: "faceText",
          description:
            'Every text in the picker, for translation: `getLabel("style", "masks")` names a pattern, `getLabel("about", "masks")` describes it and `getLabel("look", "soft")` names a look.',
        },
      ],
    },
  ],
  accessibility: [
    'The patterns are a radio group named "Pattern" (or by the label of its `Field`), with one Tab stop: the arrows move between patterns and choose.',
    "Each pattern is named by its name and described by its line; the preview faces are decorative.",
    "The looks of the chosen pattern are a second radio group, the next Tab stop after the patterns.",
  ],
}
