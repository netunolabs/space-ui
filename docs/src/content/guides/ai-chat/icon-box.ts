import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "tones",
      title: "A tone for each status",
      description:
        "The same 14px slot keeps a log aligned while the color says what happened: `foreground` for a title, `default` for the work, `faint` for what was skipped, then `success`, `warning` and `danger`.",
    },
    {
      id: "running-step",
      title: "A step that finishes",
      description:
        "Without `icon`, the child takes the slot, here a `Spinner` while the captions are generated. When it ends, a check in `success` takes its place and the text does not move.",
    },
    {
      id: "inherit",
      title: "Following the text color",
      description:
        '`tone="inherit"` leaves the color to the parent: the clock takes the amber of the notice, and the chevron changes color with the button text on hover. `stroke` makes the small chevron bolder.',
    },
  ],
  api: [
    {
      component: "IconBox",
      description:
        "A 14px `span` that holds a 16px glyph, so the icon is as tall as the capital letters and lines up with the text. It is decorative.",
      props: [
        {
          name: "icon",
          type: "Icon",
          description:
            "A Tabler icon, such as `IconChartBar`. Without it, the box shows its children.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "What fills the box when there is no `icon`, such as a `Spinner`, a `ShineIcon` or an `AgentAvatar`.",
        },
        {
          name: "tone",
          type: '"default" | "inherit" | "faint" | "foreground" | "success" | "warning" | "danger"',
          default: '"default"',
          description: "The color of the glyph.",
          values: [
            {
              name: "default",
              description: "The icon color, for the work in a row.",
            },
            {
              name: "inherit",
              description: "The color of the parent text, such as a notice.",
            },
            {
              name: "faint",
              description: "Lighter, for what was skipped or is secondary.",
            },
            {
              name: "foreground",
              description: "The text color, for the icon of a title.",
            },
            { name: "success", description: "Something that worked." },
            { name: "warning", description: "Something that needs you." },
            { name: "danger", description: "Something that failed." },
          ],
        },
        {
          name: "stroke",
          type: "number",
          default: "1.75",
          description:
            "The stroke of the Tabler icon. 1.75 is the stroke of every chat icon.",
        },
      ],
    },
  ],
  accessibility: [
    "The box has `aria-hidden`, with whatever it holds: the meaning goes in the text next to it.",
    "The tone is only color, so the text has to say the status too, as in “Didn't publish the Reel”.",
    "When the icon changes because a step ended, as in the example, announce the new text in a polite live region; the box itself says nothing.",
  ],
}
