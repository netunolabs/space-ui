import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "streaming",
      title: "While the model thinks",
      description:
        'With `status="running"` the row says "Thinking…" and is a plain line until the first text arrives. Then it opens by itself and follows the text, and when it ends it closes and says "Thought for 7 s". If the person opens or closes it meanwhile, their choice stays.',
    },
    {
      id: "stretches",
      title: "Several stretches in one turn",
      description:
        'Each stretch of reasoning is its own row, between the steps. Below 2 s the row says only "Thought", and `stopped` adds "interrupted" when the person stops the turn. `ReasoningImage` writes an image of the reasoning as text.',
    },
  ],
  api: [
    {
      component: "ReasoningRow",
      description:
        "A work row for the model's reasoning, with a brain icon and the text in a scrolling box up to 320px tall.",
      props: [
        {
          name: "status",
          type: '"running" | "done" | "stopped"',
          default: '"done"',
          description: "Where the reasoning is.",
          values: [
            {
              name: "running",
              description:
                'The model is thinking: "Thinking…" shines and the row opens while the text arrives.',
            },
            {
              name: "done",
              description: '"Thought for 4 s", faded and closed.',
            },
            {
              name: "stopped",
              description: 'The person stopped the turn: adds "interrupted".',
            },
          ],
        },
        {
          name: "duration",
          type: "number",
          description:
            'Seconds the reasoning took, inside the verb: "Thought for 4 s". Below 2 s the row says only "Thought".',
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description:
            "When the reasoning started, while it runs. The time shows from 2 s and ticks every second.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the running time, for tests and server rendering.",
        },
        {
          name: "icon",
          type: "Icon | null",
          default: "IconBrain",
          description:
            "The icon before the verb. `null` removes it, as in the working indicator.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The reasoning, already rendered, such as paragraphs from your markdown renderer. It is only in the DOM while the row is open. Without text, the row is a plain line.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the text is open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open. Like a click, it counts as a choice, so the row no longer opens and closes with `status`.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the text.",
        },
      ],
    },
    {
      component: "ReasoningImage",
      description:
        'An image in the reasoning, written as text: "[Image: …]". Pass it to your markdown renderer as the image component, such as `components.img` of react-markdown.',
      props: [
        {
          name: "alt",
          type: "string",
          description:
            'The description of the image. Without it, the text says "no description".',
        },
        {
          name: "node",
          type: "unknown",
          description:
            "The `node` react-markdown passes. It is dropped and never reaches the DOM.",
        },
      ],
    },
  ],
  accessibility: [
    "Once there is text, the header is a `button` with `aria-expanded`, and Enter or Space opens and closes it. Before that, it is a plain line.",
    'The button is named by the verb and the time in full, such as "Thought for 4 seconds".',
    'Text taller than 320px scrolls in a region named "Reasoning" with a tab stop, so the keyboard can scroll it. While the model thinks, it follows the end until the person scrolls up.',
    "Closed, the text leaves the DOM, so Tab and screen readers skip it.",
    "An image becomes its description in text, so nothing in the reasoning is an image without a name.",
    'The shine of "Thinking…" stops and the row opens without animation when the system asks for reduced motion.',
  ],
}
