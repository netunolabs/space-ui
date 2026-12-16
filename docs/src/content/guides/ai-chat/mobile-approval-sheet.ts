import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "single-request",
      title: "One request on its own",
      description:
        "Without `position` and `total` there is no pager, and after the answer the sheet offers Close instead of Next pending. `onAction` returns a Promise for Approve and Decline, so the button spins until the app settles, and Undo brings the request back.",
    },
    {
      id: "expired",
      title: "A request that expired",
      description:
        "`expired` swaps the buttons for Open conversation and Dismiss, and `outcome` says what stayed the same. Dismiss closes the sheet by itself; the app only handles Open conversation.",
    },
    {
      id: "needs-desktop",
      title: "Too big for the phone",
      description:
        "`needs-desktop` keeps the agent and the summary but takes Approve away. Open on the computer and View summary reach `onAction`; here both close the sheet and the page says what comes next.",
    },
  ],
  api: [
    {
      component: "MobileApproval",
      description:
        "A sheet from the bottom of the screen, opened from a notification, to approve or reject one request without opening the conversation.",
      props: [
        {
          name: "agentName",
          type: "string",
          required: true,
          description: "Who asks. It names the sheet.",
        },
        {
          name: "agentHue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          description: "The color of the agent's avatar.",
        },
        {
          name: "requestedAt",
          type: "string | number | Date",
          required: true,
          description: 'When it was asked, shown as "5 min ago".',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The time `requestedAt` counts from. Without it, the clock runs.",
        },
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            "The request in one sentence, with the numbers. It describes the sheet.",
        },
        {
          name: "details",
          type: "{ label: string; value: string }[]",
          description:
            "The before and after in label and value rows, such as Today, Proposed and Until.",
        },
        {
          name: "status",
          type: '"pending" | "approved" | "rejected" | "expired" | "needs-desktop"',
          default: '"pending"',
          description: "Where the request is. Your app sets it.",
          values: [
            {
              name: "pending",
              description:
                "The request with Approve, Decline and Open conversation.",
            },
            {
              name: "approved",
              description: "The result, with Next pending or Close, and Undo.",
            },
            {
              name: "rejected",
              description:
                "The result, with Next pending or Close, and Give the reason.",
            },
            {
              name: "expired",
              description:
                "Nobody answered in time: Open conversation and Dismiss.",
            },
            {
              name: "needs-desktop",
              description:
                "Too much to check on a small screen: the summary stays, with Open on the computer and View summary.",
            },
          ],
        },
        {
          name: "outcome",
          type: "string",
          description:
            "The text under the result: what changes, what stays, why it expired.",
        },
        {
          name: "onAction",
          type: "(action: MobileApprovalAction) => unknown",
          description:
            "Every button of the sheet. Return a Promise from `approve` and `reject` to keep the button spinning until it settles. `dismiss` also closes the sheet.",
          values: [
            { name: "approve", description: "Approve." },
            { name: "reject", description: "Decline." },
            {
              name: "open-conversation",
              description:
                "Open conversation, on a pending or expired request.",
            },
            {
              name: "previous",
              description: "The pager's left arrow, or a swipe to the right.",
            },
            {
              name: "next",
              description:
                "The pager's right arrow, a swipe to the left, or Next pending.",
            },
            { name: "undo", description: "Undo, after approving." },
            {
              name: "explain",
              description: "Give the reason, after rejecting.",
            },
            {
              name: "dismiss",
              description: "Close or Dismiss. The sheet closes by itself.",
            },
            {
              name: "open-desktop",
              description: "Open on the computer, on `needs-desktop`.",
            },
            {
              name: "show-summary",
              description: "View summary, on `needs-desktop`.",
            },
          ],
        },
        {
          name: "biometricHint",
          type: "string",
          description:
            "Puts a fingerprint on Approve and this line under the buttons. Asking for the fingerprint is up to your `onAction`.",
        },
        {
          name: "position",
          type: "number",
          description:
            'Where this request is among the pending ones, from 1. With `total` above 1, it adds the pager "2 of 3 pending".',
        },
        {
          name: "total",
          type: "number",
          description:
            "How many are pending, this one included. Above 1, the result offers Next pending instead of Close, so leave out the requests already decided.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the sheet is open. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description:
            "Whether it starts open, when uncontrolled. It does, as when the app mounts it from a notification.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the sheet opens or closes: Escape, a press outside, a drag down or `dismiss`.",
        },
        {
          name: "container",
          type: "HTMLElement | null",
          description:
            "Renders the sheet into this element instead of in place, such as out of a surrounding form.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the sheet, such as a `max-w-md` on wide screens.",
        },
      ],
    },
  ],
  accessibility: [
    "The sheet is a modal dialog named by the agent and described by `summary`; on approved, rejected and expired, the result's title names it instead. Tab stays inside it, and Escape closes it.",
    "It opens with the focus on the sheet itself, so screen readers start from the name and the summary.",
    'When `status` leaves `pending`, the result is announced, such as "Approved.", and takes the focus. Back on `pending`, as after Undo, the focus goes to the summary.',
    'Approve and Decline announce "Approving" and "Declining" when the Promise from `onAction` takes more than a second.',
    'Every button is at least 44px on both sides. The pager\'s arrows stay focusable with `aria-disabled` at the ends, and "2 of 3 pending" is a polite live region.',
    "Swiping sideways between requests works with touch or a pen, not a mouse; the arrows do the same for everyone. The drag handle is hidden from screen readers.",
  ],
}
