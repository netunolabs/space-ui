import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "running-out",
      title: "As the credits run out",
      description:
        'Generate until the end: the ring shows up at 70% and is red from 95%; at 100% the popover says `exhaustedNote`, shows the `blockedAction` disabled with its cost and offers to upgrade. Out of credits, "Generate 4 images" opens that popover through `open`. `onUpgrade` here adds 100 credits, so the meter leaves again below 70%: it closes the popover and `finalFocus` sends focus back to that button.',
    },
    {
      id: "no-billing-rights",
      title: "Without billing permission",
      description:
        '`canManageBilling={false}` swaps the upgrade for "Ask the admin", which calls `onRequestUpgrade`, and the note says who can change the plan. `open` and `onOpenChange` let the app close the popover once the request goes.',
    },
    {
      id: "earlier-warning",
      title: "Several quotas, an earlier warning",
      description:
        '`threshold={50}` shows the meter from 50%. The ring follows the most used quota, here the videos, and the popover lists every quota with its own bar. `planHref` adds the "View plan" link.',
    },
  ],
  api: [
    {
      component: "CreditsMeter",
      description:
        "A 24px ring for the right side of the `ComposerFooter`, after the `AutonomyPicker`. Below `threshold` it renders nothing; above it, a click opens the details.",
      props: [
        {
          name: "usage",
          type: "CreditUsage[]",
          required: true,
          description:
            "The quotas of the plan. The ring shows the most used one; the popover lists them all.",
        },
        {
          name: "threshold",
          type: "number",
          default: "70",
          description:
            "The percentage below which the meter hides. The ring turns red from 95% whatever the threshold.",
        },
        {
          name: "renewsOn",
          type: "Date | number | string",
          description: 'When the credits renew: "Renews on January 1."',
        },
        {
          name: "exhaustedNote",
          type: "string",
          description:
            'The sentence for a quota that ran out, with the period: "You\'re out of images." Without it, "You ran out of image credits."',
        },
        {
          name: "blockedAction",
          type: "{ label: string; credits: number; icon?: Icon }",
          description:
            'What the person tried and could not do, shown disabled with its cost above "Upgrade the plan" when a quota runs out: "Generate 4 images · 4 credits". Not shown without billing permission.',
        },
        {
          name: "canManageBilling",
          type: "boolean",
          default: "true",
          description:
            'Whether the person can change the plan. Without permission, the popover asks the admin with "Ask the admin" instead.',
        },
        {
          name: "onUpgrade",
          type: "() => void",
          description:
            'Adds "Upgrade the plan" when a quota runs out and the person can manage billing.',
        },
        {
          name: "onRequestUpgrade",
          type: "() => void",
          description:
            'Adds "Ask the admin" for a person without billing permission.',
        },
        {
          name: "planHref",
          type: "string",
          description:
            'Adds a "View plan" link while credits are low but not over, for a person who can manage billing.',
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the popover is open, to control it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the popover opens or closes, and with `false` when the meter hides while open.",
        },
        {
          name: "finalFocus",
          type: "RefObject<HTMLElement | null>",
          description:
            "Where focus goes when the meter hides with focus on the ring or in the popover, such as after an `onUpgrade` that raises the plan at once. Without it, focus goes to the control before the ring.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the ring button.",
        },
      ],
    },
    {
      component: "CreditUsage",
      description: "The shape of each item in `usage`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Unique among the quotas.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description: 'The name of the bar in the popover: "Images".',
        },
        {
          name: "unit",
          type: "string",
          required: true,
          description:
            'What one credit buys, in the singular: "image" makes "You ran out of image credits."',
        },
        {
          name: "used",
          type: "number",
          required: true,
          description: "Credits spent this period.",
        },
        {
          name: "total",
          type: "number",
          required: true,
          description: "Credits in the plan for the period.",
        },
      ],
    },
  ],
  accessibility: [
    'The ring is a button named after the most used quota, such as "Credits for image: 72% used" or "Credits for image: used up", so the color is never the only sign.',
    'It opens a popover titled "Plan credits"; Escape closes it and returns focus to the ring.',
    "When usage drops below `threshold` with focus on the ring or in the popover, the popover closes and focus moves to `finalFocus`, or to the control before the ring, instead of dropping to the page. It comes back closed when usage rises again.",
    'Each quota is a `meter` named by its `label`, with the value read as "72 de 100".',
    'The `blockedAction` button is disabled for real, out of the Tab order, so focus lands on "Upgrade the plan" when the popover opens.',
  ],
}
