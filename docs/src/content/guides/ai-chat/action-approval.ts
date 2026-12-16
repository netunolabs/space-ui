import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "low-risk",
      title: "Low risk, without asking again",
      description:
        "Hiding spam can skip the question next time: `dontAskAgain` adds the checkbox, and here the record says Approved in this conversation when it is checked. `extraAction` sits between the two answers, switching the `ApprovalFacts` from the summary to the comments.",
    },
    {
      id: "ask-someone-else",
      title: "Asking someone else",
      description:
        '`delegates` adds the ⋯ menu Ask for approval from…. Pick Bruno: with `status="waiting"` and `waitingFor`, the header reads Waiting for Bruno with his initials and when it was sent. Remind sets `reminded`, and Cancel request brings the request back to you.',
    },
    {
      id: "confirm-and-retry",
      title: "A second yes, then an error",
      description:
        '`confirmation` asks again in an alert dialog before `onApprove`. The first try fails: `status="error"` shows `error` in the banner and turns the approve button into Try again, which calls `onRetry` without asking again. The second try goes through.',
    },
    {
      id: "expired",
      title: "Expired",
      description:
        'With `status="expired"` the header says Approval expired and only two answers are left: Dismiss calls `onDismiss`, and Pick another time opens the `schedulePicker` and calls `onSchedule` with the new time.',
    },
  ],
  api: [
    {
      component: "ActionApproval",
      description:
        "A request banner that asks for a yes before anything leaves the app, and the record that stays after the answer. The title states the consequence and the approve button names it.",
      props: [
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            'The subject in the collapsed header, such as "Publish to Instagram @lumicosmetics".',
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description:
            'The consequence in plain words: "Publish to Instagram @lumicosmetics now".',
        },
        {
          name: "audience",
          type: "ReactNode",
          description:
            'Who will see it, or what happens next: "Visible to 12.4K followers".',
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The preview of what will happen, in a card: an `ApprovalPost` or `ApprovalFacts`.",
        },
        {
          name: "approveLabel",
          type: "string",
          required: true,
          description:
            'The yes, naming the consequence: "Publish 1 post", "Hide 3 comments".',
        },
        {
          name: "denyLabel",
          type: "string",
          required: true,
          description: 'The no, on the left: "Don\'t publish".',
        },
        {
          name: "status",
          type: '"pending" | "resolving" | "waiting" | "approved" | "declined" | "expired" | "error"',
          default: '"pending"',
          description: "Where the request is. Your app moves it.",
          values: [
            {
              name: "pending",
              description: "Waiting on the person, with every answer.",
            },
            {
              name: "resolving",
              description:
                "The answer is on its way: the buttons turn off, the `choice` one spins, and the banner is `aria-busy`.",
            },
            {
              name: "waiting",
              description:
                "Someone else approves: with `waitingFor`, the header names them, and the answers become Remind and Cancel request.",
            },
            {
              name: "approved",
              description: "The banner leaves and `resolution` stays.",
            },
            {
              name: "declined",
              description: "The banner leaves and `resolution` stays.",
            },
            {
              name: "expired",
              description:
                "Nobody answered in time: Approval expired with a clock, Dismiss and, with `onSchedule`, Pick another time.",
            },
            {
              name: "error",
              description:
                'Applying failed: the banner shows `error`, or "That didn\'t go through. Try again.", and the yes becomes Try again.',
            },
          ],
        },
        {
          name: "choice",
          type: '"approve" | "schedule" | "deny"',
          description:
            "The button that spins while `resolving`. Without it, the approve button spins.",
        },
        {
          name: "onApprove",
          type: "() => void",
          description:
            "Runs on the yes, after the second yes when there is a `confirmation`.",
        },
        {
          name: "onDeny",
          type: "(reason?: string) => void",
          description:
            "Runs on the no. With `reasonPrompt` it runs after the reason step, with the text, or `undefined` when the person skips.",
        },
        {
          name: "reasonPrompt",
          type: "string",
          description:
            "Turns the no into a step: the question, a field for the reason, Skip and Send reason.",
        },
        {
          name: "reasonPlaceholder",
          type: "string",
          description: "The placeholder of the reason field.",
        },
        {
          name: "onSchedule",
          type: "(value?: ScheduleValue) => void",
          description:
            "Adds Schedule, and Pick another time when expired. With `schedulePicker` it gets the chosen `{ date, time }`; without it, it gets nothing and your app picks the time. Hidden after an error.",
        },
        {
          name: "schedulePicker",
          type: 'Omit<SchedulePickerProps, "onSchedule">',
          description:
            "Makes Schedule open the day and time picker in a popover: `now`, `suggestions`, `conflicts` and the rest of `SchedulePicker`.",
        },
        {
          name: "scheduleLabel",
          type: "string",
          default: '"Schedule"',
          description: "The text of the schedule button.",
        },
        {
          name: "extraAction",
          type: "{ label: string; icon?: Icon; onClick: () => void }",
          description:
            'A step between the no and the yes, such as "Review one by one" or "Change image".',
        },
        {
          name: "dontAskAgain",
          type: "{ label: string; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void }",
          description:
            "A checkbox under the preview to stop asking. Only for low-risk actions, such as replying to comments. Hidden while waiting.",
        },
        {
          name: "delegates",
          type: "{ id: string; label: string; icon?: Icon }[]",
          description:
            "Adds the ⋯ menu Ask for approval from…, with colleagues or the client by link.",
        },
        {
          name: "onDelegate",
          type: "(id: string) => void",
          description: "Runs with the `id` picked in that menu.",
        },
        {
          name: "waitingFor",
          type: "{ name: string; shortName?: string; sentAt: DateInput; now?: DateInput }",
          description:
            'Who approves, for `status="waiting"`: the header shows their initials and "Waiting for Ana · sent 2 h ago". Without it, or with an empty name, the header says Waiting for approval. `shortName` replaces the first name; `now` fixes the relative time, which otherwise moves every minute.',
        },
        {
          name: "onRemind",
          type: "() => void",
          description: "The Remind button, while waiting.",
        },
        {
          name: "reminded",
          type: "boolean",
          description:
            'Remind becomes Reminder sent and turns off, and screen readers hear "Reminder sent to Ana." unless `announcement` says something else.',
        },
        {
          name: "onCancelRequest",
          type: "() => void",
          description: "The Cancel request button, while waiting.",
        },
        {
          name: "onDismiss",
          type: "() => void",
          description: "The Dismiss button, when expired.",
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
          description: "Runs on Try again, without a second confirmation.",
        },
        {
          name: "confirmation",
          type: "{ title: string; description?: ReactNode; confirmLabel: string; cancelLabel?: string }",
          description:
            'Asks for a second yes in an alert dialog before `onApprove`, for high stakes. `cancelLabel` defaults to "Back".',
        },
        {
          name: "resolution",
          type: "ReactNode",
          description:
            "What stays in the conversation once approved or declined, such as an `ApprovalRecord` and an `ActionReceipt`.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear when the request changes, such as "Approved. The post was published."',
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
            "Controls whether the banner is open; pair it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "The open state on mount, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Called with the new state when the person opens or collapses the banner.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the banner's `section`.",
        },
      ],
    },
    {
      component: "ApprovalPost",
      description:
        "The thumbnail of a post: up to 3 images (1 in a narrow card), the caption in two lines and a link to the full preview. It takes the attributes of a `div`.",
      props: [
        {
          name: "images",
          type: "ReadonlyArray<{ src: string; alt: string }>",
          required: true,
          description: "The images of the post. Each needs its `alt`.",
        },
        {
          name: "meta",
          type: "ReactNode",
          required: true,
          description:
            'The account and the format: "@lumicosmetics · Carousel with 3 images".',
        },
        {
          name: "caption",
          type: "string",
          required: true,
          description: "The caption, cut at two lines.",
        },
        {
          name: "icon",
          type: "Icon",
          description:
            "The network's Tabler icon, such as `IconBrandInstagram`.",
        },
        {
          name: "previewHref",
          type: "string",
          description:
            'Adds the link to the full preview. A "#id" on the same page scrolls to that block and moves the focus to it.',
        },
        {
          name: "previewLabel",
          type: "string",
          default: '"View preview"',
          description: "The text of that link.",
        },
      ],
    },
    {
      component: "ApprovalFacts",
      description:
        "The numbers or details of the action, as label and value pairs. It renders a `dl`.",
      props: [
        {
          name: "items",
          type: "ReadonlyArray<{ label: string; value: ReactNode }>",
          required: true,
          description: "The pairs, in order. Labels must be unique.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a request banner: a `section` named "Approval needed", "Waiting for Bruno" or "Approval expired", read when it shows up. Inside a `ChatScreen`, Alt+A reaches it from the composer.',
    "No shortcut approves: the person presses the button that names the consequence, and with `confirmation` confirms again in an alert dialog, where Back backs out.",
    "While `resolving`, the buttons stay in the Tab order with `aria-disabled`, the chosen one shows a spinner, and the banner has `aria-busy`.",
    "Declining with `reasonPrompt` moves the focus to the reason field, named by the visible question and described as optional.",
    "Picking someone in the ⋯ menu or pressing Cancel request swaps the buttons; the focus moves to the banner's header, which names the new step.",
    "Once approved or declined, the banner leaves and `resolution` takes the focus if the focus was in the banner. `announcement` and the reminder are read in a polite live region.",
    "`ApprovalFacts` is a description list, so each label is read with its value. The View preview link of `ApprovalPost` scrolls without animation when the person prefers reduced motion.",
  ],
}
