import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "pulse",
      title: "Pulsing while it runs",
      description:
        "`pulse` beats while the campaign runs; pausing it turns the dot `neutral` and still. The line next to the dot says the same thing in words.",
    },
    {
      id: "sidebar",
      title: "With the meaning hidden",
      description:
        "In a narrow sidebar the dot is the only sign of the status in view, so the status goes in visually hidden text inside the same button. `halo` marks the conversation that waits for you.",
    },
    {
      id: "table",
      title: "In a table",
      description:
        "A dot before each status word makes a column easy to scan. `neutral` is for what ended and needs nothing.",
    },
  ],
  api: [
    {
      component: "StatusDot",
      description:
        "An 8px `span` with the status color. It is decorative: the meaning always goes in text next to it.",
      props: [
        {
          name: "tone",
          type: '"info" | "success" | "warning" | "danger" | "neutral"',
          default: '"info"',
          description: "The color.",
          values: [
            {
              name: "info",
              description: "Something in progress, such as an agent at work.",
            },
            {
              name: "success",
              description: "Done or connected.",
            },
            {
              name: "warning",
              description: "Waits for someone, such as an approval.",
            },
            {
              name: "danger",
              description: "Failed or blocked.",
            },
            {
              name: "neutral",
              description: "Idle or finished, with nothing to do.",
            },
          ],
        },
        {
          name: "pulse",
          type: "boolean",
          default: "false",
          description:
            "Pulses while something happens. It stops with reduced motion and pauses off screen or in a hidden tab.",
        },
        {
          name: "halo",
          type: "boolean",
          default: "false",
          description:
            "A 3px ring in the dot's tone, for what asks for attention.",
        },
      ],
    },
  ],
  accessibility: [
    "The dot has `aria-hidden`: put the status in a label, a title or visually hidden text next to it.",
    "The tones differ only in color, so the status has to be in words for people who do not tell the colors apart.",
    'The pulse stops when the system asks for reduced motion or a parent has `data-motion="reduce"`, and it pauses when the dot leaves the screen or the tab is hidden.',
  ],
}
