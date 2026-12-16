import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "adjust-values",
      title: "Adjusting the values",
      description:
        "Adjust turns the Proposed column into fields: type a value, press Enter to round it and move to the next, and Escape or Finish adjusting to finish. `value` and `onValueChange` are controlled here so the app can write the `totalNote`; the approve button always counts the lines that change.",
    },
    {
      id: "partial",
      title: "Applied in part",
      description:
        'The first try applies only part: with `status="partial"` and a `result` on each line, the table switches to Before, Now and Result, the failed line shows its `reason`, and `error` is read assertively. Try again calls `onRetry`; Undo what went in calls `onUndo`, and here an undone receipt takes the banner\'s place.',
    },
    {
      id: "stale",
      title: "Out of date",
      description:
        "Someone changed a value after the proposal: `stale` says who and when, the line's `previous` value shows struck through, and approving stays off until Refresh. Here `onRefresh` loads new lines and clears `stale`.",
    },
    {
      id: "over-limit",
      title: "Above your limit",
      description:
        '`overLimit` adds the warning and turns the yes into Ask Carla for approval, and a `limit` at 90% or more turns amber. Here `onRequestApproval` moves to `status="waiting"` with `waitingFor`: the header reads Waiting for Carla · sent now with her initials, and the answers become Remind and Cancel request, as in `ActionApproval`.',
    },
  ],
  api: [
    {
      component: "BudgetProposal",
      description:
        'A request banner, "Budget proposal", that moves daily budget between campaigns: a table with before, after and the change, the total, the impact and the limit. The approve button always says how many changes it applies.',
      props: [
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            'The subject in the collapsed header: "Move $400/day to Cart remarketing".',
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The proposal in one sentence.",
        },
        {
          name: "reason",
          type: "ReactNode",
          description: "Why, in one or two lines, with the source of the data.",
        },
        {
          name: "lines",
          type: "BudgetLine[]",
          required: true,
          description: "One row per campaign or ad set.",
        },
        {
          name: "status",
          type: '"proposed" | "applying" | "waiting" | "applied" | "partial" | "declined"',
          default: '"proposed"',
          description: "Where the proposal is. Your app moves it.",
          values: [
            {
              name: "proposed",
              description:
                "Waiting for an answer: Decline, Adjust, Schedule for… with `onSchedule`, and the yes.",
            },
            {
              name: "applying",
              description:
                "The yes is on its way: the buttons turn off, each changed line spins, and the banner is `aria-busy`.",
            },
            {
              name: "waiting",
              description:
                "Someone else approves, after `onRequestApproval`: with `waitingFor`, the header names them, and the answers become Remind and Cancel request.",
            },
            {
              name: "applied",
              description:
                "The banner leaves and `resolution` stays, such as an `ActionReceipt` with undo.",
            },
            {
              name: "partial",
              description:
                "Only some lines went through: the table shows the result of each changed line, `error` is read assertively, and the answers become Undo what went in and Try again.",
            },
            {
              name: "declined",
              description: "The banner leaves and `resolution` stays.",
            },
          ],
        },
        {
          name: "onApprove",
          type: "(value: BudgetValues) => void",
          description:
            "Runs on the yes, after the second yes when there is a `confirmation`. It gets the value of every line, adjusted or proposed.",
        },
        {
          name: "onDecline",
          type: "() => void",
          description: "The Decline button.",
        },
        {
          name: "value",
          type: "BudgetValues",
          description:
            "Only the values the person adjusted, as a `Record<string, number>` of line `id` to dollars per day. The other lines keep their `proposed`.",
        },
        {
          name: "defaultValue",
          type: "BudgetValues",
          description: "The adjusted values it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: BudgetValues) => void",
          description: "Runs as the person types in a field.",
        },
        {
          name: "adjusting",
          type: "boolean",
          description:
            "Whether the Proposed column is made of fields. Pass it with `onAdjustingChange`.",
        },
        {
          name: "defaultAdjusting",
          type: "boolean",
          default: "false",
          description: "Whether it starts adjusting, when uncontrolled.",
        },
        {
          name: "onAdjustingChange",
          type: "(adjusting: boolean) => void",
          description: "Runs on Adjust, on Finish adjusting and on Escape.",
        },
        {
          name: "totalNote",
          type: "ReactNode",
          description: 'After "Daily total", such as "+$5,600 until Dec 24".',
        },
        {
          name: "effect",
          type: "{ label: ReactNode; icon?: Icon }",
          description:
            'The expected impact under the table, such as "Expected effect: average CPA −8% (estimate)". Hidden while adjusting.',
        },
        {
          name: "limit",
          type: "BudgetLimit",
          description:
            'The account\'s monthly cap: "Within the monthly limit of $40,000 (78% used)", in amber from 90% on.',
        },
        {
          name: "overLimit",
          type: "BudgetOverLimit",
          description:
            "The change is above what the person can approve: a warning, and the yes becomes Ask … for approval, which calls `onRequestApproval`.",
        },
        {
          name: "onRequestApproval",
          type: "() => void",
          description:
            'The Ask … for approval button, with `overLimit`. Move to `status="waiting"` so the request does not go out twice.',
        },
        {
          name: "waitingFor",
          type: "{ name: string; shortName?: string; sentAt: DateInput; now?: DateInput }",
          description:
            'Who approves, for `status="waiting"`: the header shows their initials and "Waiting for Carla · sent now". Without it, or with an empty name, the header says Waiting for approval. `shortName` replaces the first name; `now` fixes the relative time, which otherwise moves every minute.',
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
            'Remind becomes Reminder sent and turns off, and screen readers hear "Reminder sent to Carla." unless `announcement` says something else.',
        },
        {
          name: "onCancelRequest",
          type: "() => void",
          description:
            "The Cancel request button, while waiting. Move back to `proposed`.",
        },
        {
          name: "stale",
          type: "ReactNode",
          description:
            'The values changed since the proposal: "Ana changed Remarketing at 14:28." It shows a note with Refresh, hides Adjust, the schedule button and the total, and keeps the yes off.',
        },
        {
          name: "onRefresh",
          type: "() => void",
          description: "The Refresh button of the `stale` note.",
        },
        {
          name: "onSchedule",
          type: "(value?: ScheduleValue) => void",
          description:
            "Adds Schedule for…, hidden while adjusting or out of date. With `schedulePicker` it gets the chosen `{ date, time }`.",
        },
        {
          name: "schedulePicker",
          type: 'Omit<SchedulePickerProps, "onSchedule">',
          description:
            "Makes Schedule for… open the day and time picker in a popover. See Schedule picker.",
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            'What did not go through, when `status="partial"`. By default "Some changes did not go in."',
        },
        {
          name: "onUndo",
          type: "() => void",
          description: "Undo what went in, when partial.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Try again, when partial.",
        },
        {
          name: "confirmation",
          type: "{ title: string; description?: ReactNode; confirmLabel: string; cancelLabel?: string }",
          description:
            'Asks for a second yes in an alert dialog before `onApprove`, such as "This will change 3 campaigns in Meta Ads."',
        },
        {
          name: "resolution",
          type: "ReactNode",
          description:
            "What stays in the conversation once applied or declined: the receipt with undo, or the record.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear when it changes, such as "Budget changed in Meta Ads."',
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
            "Whether the proposal is expanded. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "Whether it starts expanded, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the proposal expands or collapses.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the banner.",
        },
      ],
    },
    {
      component: "BudgetLine",
      description: "One row of `lines`. Amounts are dollars per day.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "The key of the line in `value`.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description: "The campaign or ad set.",
        },
        {
          name: "current",
          type: "number",
          required: true,
          description: "Today's daily budget.",
        },
        {
          name: "proposed",
          type: "number",
          required: true,
          description:
            "The proposed daily budget. Equal to `current`, the line shows no change.",
        },
        {
          name: "previous",
          type: "number",
          description:
            "The value when the proposal was made, if it changed since: shown struck through under `current`.",
        },
        {
          name: "result",
          type: '"applied" | "failed"',
          description: 'What happened to the line, for `status="partial"`.',
        },
        {
          name: "reason",
          type: "string",
          description:
            'Why it failed: "Meta Ads rejected it: the campaign is under review."',
        },
      ],
    },
    {
      component: "BudgetLimit",
      description: "The value of `limit`.",
      props: [
        {
          name: "monthly",
          type: "number",
          required: true,
          description: "The account's monthly cap, in dollars.",
        },
        {
          name: "usedPercent",
          type: "number",
          required: true,
          description:
            "How much of the cap is used with the proposal. From 90 on, the note turns amber.",
        },
      ],
    },
    {
      component: "BudgetOverLimit",
      description: "The value of `overLimit`.",
      props: [
        {
          name: "approver",
          type: "string",
          required: true,
          description:
            'Who approves above the person\'s limit. "Ana Ribeiro" makes the button "Ask Ana for approval".',
        },
        {
          name: "message",
          type: "ReactNode",
          required: true,
          description: "The warning that explains the limit.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a request banner named "Budget proposal" or "Waiting for Carla", read when it shows up and again when the label changes. Inside a `ChatScreen`, Alt+A reaches it from the composer.',
    "Asking for approval or canceling the request swaps the buttons; the focus moves to the banner's header, which names the new step.",
    'The table has a hidden caption, column headers and the campaign as the header of each row. A change is read in full, such as "+$400, goes up 400 dollars a day", and only an increase gets color, so a cut does not look like an error.',
    'While adjusting, each field is named "Proposed for Holiday Kit Reels, in dollars a day". Enter rounds the value, announces the new daily total and moves to the next field; Escape ends the adjustment, returns the focus to the Adjust button and announces "Adjustment done."',
    "When the table does not fit even in the narrow layout, it becomes a focusable region named by its caption, so the keyboard can scroll it.",
    "A blocked yes, out of date or with nothing to apply, stays in the Tab order with `aria-disabled`; the reason to refresh is in its `title`. Refresh leaves with the note, so it hands the focus to the yes.",
    "A partial result reads its error assertively, and the yes turns into Try again in the same place, keeping the focus. Once applied or declined, `resolution` takes the focus if the focus was in the banner, and `announcement` is read in a polite live region.",
  ],
}
