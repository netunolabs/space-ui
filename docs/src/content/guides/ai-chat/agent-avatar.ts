import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "status",
      title: "Status while the agent works",
      description:
        "`status` puts a dot in the corner and `pulse` makes it beat while the work runs. The dot only adds color: the text beside the name says what is going on. On a raised surface, `--agent-avatar-ring` paints the dot's ring in the surface color.",
    },
    {
      id: "hues",
      title: "The six agent colors",
      description:
        "Each agent keeps one `hue` everywhere it appears. `agentHueStyle` sets the same color as `--agent` on any parent, here the card's left line and its 12% background.",
    },
    {
      id: "sizes",
      title: "Sizes by place",
      description:
        "32px next to the name in a header, 20px in a list row and the default 14px inside a sentence, right before the agent's name.",
    },
    {
      id: "with-a-face",
      title: "With a face",
      description:
        "`face` draws any node in place of the planet, such as a `Face` from the Faces kit at the same `size`. It fills the box and is clipped to it, so the status dot stays on top: the face shows the motion, such as `work`, and `status` the dot.",
    },
    {
      id: "square",
      title: "Square, beside people",
      description:
        '`shape="square"` tells the agents from the people at a glance in a list with both. The label says it in words too.',
    },
  ],
  api: [
    {
      component: "AgentAvatar",
      description:
        "A `span` with the planet drawn in SVG, or the `face` you pass. It is decorative: the agent's name always goes beside it.",
      props: [
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          default: '"uranus"',
          description:
            "The agent's color. The light side, the shade and the craters all come from it.",
        },
        {
          name: "size",
          type: "14 | 16 | 20 | 24 | 32 | 40",
          default: "14",
          description:
            "The size in pixels. The status dot grows with it, from 6 to 12px.",
          values: [
            {
              name: "14",
              description: "Inside a line of text, next to the name.",
            },
            { name: "16", description: "Menus, mentions and compact rows." },
            { name: "20", description: "Sidebar and list rows." },
            { name: "24", description: "Lists with a second line of text." },
            { name: "32", description: "The header of a conversation." },
            { name: "40", description: "An empty conversation or a profile." },
          ],
        },
        {
          name: "shape",
          type: '"circle" | "square"',
          default: '"circle"',
          description:
            "The outline. `square` has rounded corners, to tell agents from people in the same list.",
        },
        {
          name: "face",
          type: "ReactNode",
          description:
            "Drawn in place of the planet, such as a `Face` with the same `size`. It fills the box, is clipped to it and sits under the status dot. `hue` still sets `--agent` for the parents that read it.",
        },
        {
          name: "status",
          type: '"info" | "success" | "warning" | "danger" | "neutral"',
          description:
            "Adds a `StatusDot` in the bottom-right corner. Its ring takes `--agent-avatar-ring`, which defaults to `--background`.",
        },
        {
          name: "pulse",
          type: "boolean",
          description:
            "Makes the dot pulse while the agent works. It has no effect without `status`.",
        },
      ],
    },
    {
      component: "agentHueStyle",
      description:
        "A function, not a component: `agentHueStyle(hue)` returns a `style` that sets `--agent` to the agent's color, for a parent that takes the same color, such as `bg-(--agent)/12`.",
      props: [
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          required: true,
          description: "The agent whose color the element takes.",
        },
      ],
    },
  ],
  accessibility: [
    "The avatar has `aria-hidden`, and so do its status dot and its `face`, even one with a `label`: put the agent's name in text next to it, as every chat component does.",
    "The status is only color, so say it in words too, such as a line under the name or visually hidden text.",
    '`pulse` stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and pauses when the avatar is off screen or the tab is hidden.',
  ],
}
