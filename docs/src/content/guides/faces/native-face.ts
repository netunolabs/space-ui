import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "status-board",
      title: "The state in the eyes",
      description:
        "Four agents at work, replying, waiting for you and failing. The eyes are caves with a light inside: `think`, `work`, `speak` and `done` light them, `error` turns them orange on a grey creature and `pause` closes them. Each card says in words what the agent is doing.",
    },
    {
      id: "reply",
      title: "While it replies",
      description:
        'Set `state="speak"` while the answer streams in and the eyes flicker with it; back to `idle` when the text is complete.',
    },
    {
      id: "creature-picker",
      title: "Picking the creature",
      description:
        "`creature` is the only part, from `FACE_PARTS.natives`. The options are `still`, so the grid draws once and only the face on top moves.",
    },
  ],
  api: [
    {
      component: "NativeFace",
      description:
        "A `span` with a creature made of terrain, raymarched in WebGL2 and lit like a block of clay, with two caves for eyes. All the 3D faces on a page draw through one shared WebGL2 context. Other props go on the `span`.",
      props: [
        {
          name: "recipe",
          type: 'FaceRecipeOf<"natives">',
          required: true,
          description:
            '`{ v: 1, style: "natives", look, color, seed, creature }`. `color` paints the creature and tints the tile; `seed` staggers its blinks and glances. With `look` set to `"tile"` the creature stands on the tile\'s bottom edge; `"free"` cuts it flat above the bottom, for a background of your own.',
        },
        {
          name: "recipe.creature",
          type: 'FacePartValue<"natives", "creature">',
          required: true,
          description:
            "Which creature. Each one has its own eyes and its own place in the light.",
          values: [
            { name: "monolith", description: "A tall standing stone." },
            { name: "iceberg", description: "A faceted block of ice." },
            { name: "dune", description: "A sand drift curling to a tip." },
            { name: "arch", description: "A rock arch with an opening." },
            { name: "volcano", description: "A cone with a crater on top." },
            {
              name: "balancer",
              description: "Round stones stacked under a flat one.",
            },
            {
              name: "basalt",
              description: "A cluster of six-sided columns.",
            },
            { name: "mesa", description: "A plateau in three tiers." },
          ],
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description:
            "What the agent is doing, shown by the light and the eyes.",
          values: [
            {
              name: "idle",
              description: "Dark eyes that glance around now and then.",
            },
            {
              name: "think",
              description: "The light circles it; lit eyes look up.",
            },
            {
              name: "work",
              description: "Lit eyes, with dust blowing past.",
            },
            {
              name: "speak",
              description: "The eyes flicker as it talks.",
            },
            {
              name: "wait",
              description: "It leans over with its eyes wide open.",
            },
            {
              name: "done",
              description: "Glowing, smiling eyes and a hop.",
            },
            {
              name: "error",
              description: "Grey, backlit, with slanted orange eyes.",
            },
            {
              name: "pause",
              description: "Backlit and dim, with the eyes shut.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "The side in pixels. At 40 or less the eyes are drawn larger; from 80 up the creature turns to follow the pointer.",
        },
        {
          name: "still",
          type: "boolean",
          description:
            "Draws the state once and never moves, for pickers and long lists.",
        },
        {
          name: "label",
          type: "string",
          description:
            "The face's accessible name. Leave it out when the agent's name is already next to the face.",
        },
      ],
    },
  ],
  accessibility: [
    "Without `label` the face is hidden from screen readers (`aria-hidden`), so keep the agent's name in text next to it; with `label` it is an image with that name.",
    "No badge marks the state on these faces: write it next to the name as well.",
    'Reduced motion (the system setting or `data-motion="reduce"` on an ancestor) and `still` draw each state as a single frame. Off screen, or with the tab hidden, the face stops drawing.',
    'If the browser has no WebGL2, the face gets `data-webgl="unavailable"` and a plain disc in its color.',
  ],
}
