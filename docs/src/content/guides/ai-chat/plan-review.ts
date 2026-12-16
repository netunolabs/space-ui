import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "long-plan",
      title: "A long plan",
      description:
        "The plan scrolls inside its card, named by `planLabel`, and `impact` stays under it. `title`, `approveLabel` and `adjustLabel` fit the words to a content calendar. With no composer to receive the focus, the Change the calendar button collapses the banner, moves the focus to its chevron and leaves waiting for your change as the summary.",
    },
    {
      id: "send-error",
      title: "When the answer does not go",
      description:
        'Approving fails the first time: `status="error"` shows "The answer to the plan couldn\'t be sent." and the approve button becomes Try again, which calls `onRetry`. The second try goes through and `announcement` reads the result.',
    },
    {
      id: "confirmation",
      title: "A second yes for a big plan",
      description:
        "`confirmation` repeats the amount in an alert dialog before `onApprove`; Review again, its `cancelLabel`, backs out with nothing done. Once approved, the `resolution` shows the work that starts.",
    },
  ],
  api: [
    {
      component: "PlanReview",
      description:
        'A request banner, "Plan to approve", that asks for a yes to a whole plan before the agent carries it out. Adjusting does not answer: it hands the turn to the composer.',
      props: [
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            'The subject in the collapsed header, such as "Holiday 2026 campaign, 3 ad sets".',
        },
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The plan, usually markdown in a `ChatProse`. It scrolls inside the card past 288px.",
        },
        {
          name: "title",
          type: "ReactNode",
          default: '"Can I go ahead with this plan?"',
          description: "The agent's question above the plan.",
        },
        {
          name: "planLabel",
          type: "string",
          default: '"Plan"',
          description: "The name of the plan's area for screen readers.",
        },
        {
          name: "impact",
          type: "ReactNode",
          description:
            'What the plan changes, under it: "Will create 3 ad sets and use up to $1,200/day".',
        },
        {
          name: "status",
          type: '"pending" | "resolving" | "adjusting" | "approved" | "error"',
          default: '"pending"',
          description: "Where the plan is. Your app moves it.",
          values: [
            { name: "pending", description: "Waiting for an answer." },
            {
              name: "resolving",
              description:
                "The yes is on its way: the approve button spins, both turn off, and the banner is `aria-busy`.",
            },
            {
              name: "adjusting",
              description:
                "The person is writing changes in the composer: the summary reads waiting for your change, and a banner mounted in this state starts collapsed.",
            },
            {
              name: "approved",
              description: "The banner leaves and `resolution` stays.",
            },
            {
              name: "error",
              description:
                'The answer did not go: the banner shows `error`, or "The answer to the plan couldn\'t be sent.", and the yes becomes Try again.',
            },
          ],
        },
        {
          name: "onApprove",
          type: "() => void",
          description:
            "Runs on the yes, after the second yes when there is a `confirmation`.",
        },
        {
          name: "onAdjust",
          type: "() => void",
          description:
            'Runs on the adjust button, as the banner collapses. Your app moves the focus to the composer with something like "Change in the plan: "; without that, the focus goes to the chevron.',
        },
        {
          name: "approveLabel",
          type: "string",
          default: '"Approve plan"',
          description: "The text of the yes.",
        },
        {
          name: "adjustLabel",
          type: "string",
          default: '"Adjust the plan"',
          description: "The text of the button on the left.",
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            "What went wrong, in the banner's error box. It also turns the yes into Try again.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            "Runs on Try again. Without it, Try again approves again, with the `confirmation` if there is one.",
        },
        {
          name: "confirmation",
          type: "{ title: string; description?: ReactNode; confirmLabel: string; cancelLabel?: string }",
          description:
            'Asks for a second yes in an alert dialog before `onApprove`, such as above an amount. `cancelLabel` defaults to "Back".',
        },
        {
          name: "resolution",
          type: "ReactNode",
          description:
            "What stays in the conversation once approved: the record and the work that starts, such as `WorkRow`s.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear when it changes, such as "Plan approved. Paid media started creating the ad sets."',
        },
        {
          name: "announce",
          type: "boolean",
          default: "true",
          description:
            "Reads the banner's label and summary when it shows up and when they change. Pass `false` for a request restored with the conversation.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the banner is open. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            'Whether it starts open, when uncontrolled. By default it is open unless `status` is `"adjusting"`.',
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the banner opens or collapses, including the collapse of adjusting.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the banner.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a request banner named "Plan to approve", read when it shows up. Inside a `ChatScreen`, Alt+A reaches it from the composer.',
    "The plan sits in a `section` named by `planLabel` that takes the focus, so the keyboard can scroll a long plan before reaching the buttons.",
    "Adjusting collapses the banner; when the focus was inside, it moves to the chevron, and your `onAdjust` can take it on to the composer.",
    "While `resolving`, both buttons stay in the Tab order with `aria-disabled`, the yes shows a spinner, and the banner has `aria-busy`.",
    "With `confirmation`, the second yes is an alert dialog that keeps the focus until the person confirms or backs out.",
    "Once approved, the banner leaves and `resolution` takes the focus if the focus was in the banner. `announcement` is read in a polite live region.",
  ],
}
