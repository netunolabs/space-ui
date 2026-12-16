import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "failed-send",
      title: "A reply that fails to send",
      description:
        "Both replies are already approved, so Send 2 approved is ready. The app sends them: one becomes `sent` with a link to the post, the other `failed` with the reason in `note`. A failed item offers Try again, the platform's `directLabel` and Discard, and the screen reader hears the batch summed up by status.",
    },
    {
      id: "one-by-one",
      title: "Sending one at a time",
      description:
        "Without `title`, `filters` and `onSendApproved`, the queue is just the items. Here Send publishes at once, and `actions` keeps each item to Send, Edit and Skip. Focus an item and press Enter, E or S; Edit saves through `onReplyChange`.",
    },
  ],
  api: [
    {
      component: "PendingRequests",
      description:
        "A queue of comments and messages, each with the reply the agent suggests. Your app keeps the items: the queue reports what the person did, and you set the new `status`. It also takes the attributes of a `section`.",
      props: [
        {
          name: "items",
          type: "ReplyItem[]",
          required: true,
          description: "The comments, in the order they show. See `ReplyItem`.",
        },
        {
          name: "onAction",
          type: "(action: ReplyAction, item: ReplyItem) => unknown",
          description:
            "The person pressed an action, or its key, on an item. Update that item's `status`; the queue announces the change.",
          values: [
            {
              name: "send",
              description:
                "Send, or Enter: queue it for the batch, or publish at once.",
            },
            { name: "skip", description: "Skip, or S: no reply." },
            {
              name: "hide",
              description: "Hide: hide the comment when the queue is sent.",
            },
            {
              name: "forward",
              description:
                "Hand over to support: hand it to someone on the team.",
            },
            {
              name: "undo",
              description: "Undo, on the status line: back to `suggested`.",
            },
            {
              name: "retry",
              description: "Try again, on a `failed` item.",
            },
            {
              name: "direct",
              description:
                "The platform's `directLabel`, on a `failed` item: answer in private instead.",
            },
            {
              name: "discard",
              description: "Discard, on a `failed` item.",
            },
          ],
        },
        {
          name: "onReplyChange",
          type: "(id: string, reply: string) => void",
          description: "Save in the editor. Put the new `reply` on the item.",
        },
        {
          name: "label",
          type: "string",
          default: '"Reply queue"',
          description: "Names the region for screen readers.",
        },
        {
          name: "title",
          type: "string",
          description:
            'The header, such as "32 new comments". Without it and without filters, there is no header.',
        },
        {
          name: "summary",
          type: "string",
          description:
            'Follows the title in a fainter ink, such as "5 need attention".',
        },
        {
          name: "filters",
          type: "{ value: string; label: string; match?: (item: ReplyItem) => boolean }[]",
          description:
            "The filter toggle in the header, shown with two or more. A filter without `match` shows every item.",
        },
        {
          name: "filter",
          type: "string",
          description:
            "The `value` of the active filter. Pass it with `onFilterChange`.",
        },
        {
          name: "defaultFilter",
          type: "string",
          description:
            "The filter active at first, when uncontrolled. Without it, the first one.",
        },
        {
          name: "onFilterChange",
          type: "(value: string) => void",
          description: "Runs when the person picks another filter.",
        },
        {
          name: "editing",
          type: "string | null",
          description:
            "The `id` of the item whose reply is open in the editor. Pass it with `onEditingChange`.",
        },
        {
          name: "defaultEditing",
          type: "string | null",
          description:
            "The item open in the editor at first, when uncontrolled.",
        },
        {
          name: "onEditingChange",
          type: "(id: string | null) => void",
          description: "Runs when the editor opens, saves or cancels.",
        },
        {
          name: "onSendApproved",
          type: "() => unknown",
          description:
            "Adds the footer with Send N approved. Return a Promise to keep the button spinning until the batch is done.",
        },
        {
          name: "approvedCount",
          type: "number",
          description:
            "How many go in the batch, when some approved items are not loaded. Without it, the queue counts the `queued` items.",
        },
        {
          name: "onApproveAll",
          type: "(checked: boolean) => void",
          description:
            "Adds Approve all suggested to the footer. Set every suggested item with a reply to `queued`, or back.",
        },
        {
          name: "sensitiveHint",
          type: "string",
          description:
            "A line under each item without a reply, saying why the agent did not suggest one.",
        },
        {
          name: "agentHue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          default: '"uranus"',
          description: "The color of the line beside each suggested reply.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            'The time "12 min ago" counts from. Without it, the clock runs; pass it when rendering on the server.',
        },
      ],
    },
    {
      component: "ReplyItem",
      description: "The shape of each item in `items`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Unique in the queue.",
        },
        {
          name: "platform",
          type: "{ name: string; icon: Icon; directLabel?: string }",
          required: true,
          description:
            'Where the comment came from. `directLabel`, such as "Send a DM", adds the private answer to a failed item.',
        },
        {
          name: "author",
          type: "string",
          required: true,
          description:
            'Who wrote it, with the @ where there is one: "@mari.souza".',
        },
        {
          name: "postedAt",
          type: "string | number | Date",
          required: true,
          description: 'When it was written, shown as "12 min ago".',
        },
        {
          name: "intent",
          type: "string",
          required: true,
          description:
            'What the agent read in it, as a tag: "price question", "complaint".',
        },
        {
          name: "intentTone",
          type: '"neutral" | "negative"',
          description: "`negative` paints the tag red.",
        },
        {
          name: "comment",
          type: "string",
          required: true,
          description: "What the person wrote, cut at two lines.",
        },
        {
          name: "reply",
          type: "string",
          description:
            "The suggested reply. Without it the item is sensitive: it gets a Needs a person tag and only Hand over to support, Write a reply and Skip.",
        },
        {
          name: "status",
          type: '"suggested" | "queued" | "sent" | "skipped" | "hidden" | "forwarded" | "failed"',
          default: '"suggested"',
          description:
            "Where the reply is. Only `suggested` and `failed` show actions; the others show a status line, with Undo except on `sent`.",
          values: [
            { name: "suggested", description: "Waiting for the person." },
            {
              name: "queued",
              description: "Approved, waiting for the batch to go out.",
            },
            {
              name: "sent",
              description:
                "Published. With `sentAt` it shows the time, and with `href` a link to see it.",
            },
            { name: "skipped", description: "Left without a reply, dimmed." },
            {
              name: "hidden",
              description: "The comment will be hidden when the queue is sent.",
            },
            {
              name: "forwarded",
              description:
                "Handed to the team, with `note` saying who was told.",
            },
            {
              name: "failed",
              description: "Did not go out, with `note` saying why.",
            },
          ],
        },
        {
          name: "sentAt",
          type: "string | number | Date",
          description: "When it was published.",
        },
        {
          name: "href",
          type: "string",
          description: "Where to see the published reply; opens in a new tab.",
        },
        {
          name: "note",
          type: "string",
          description:
            "The detail of a `forwarded` or `failed` status, such as who on the team was told.",
        },
        {
          name: "actions",
          type: "ReplyCommand[]",
          description:
            'Only these actions show, such as `["send", "edit", "skip"]` for an autonomy that cannot hide comments. Keys follow the same list.',
        },
      ],
    },
  ],
  accessibility: [
    'Each item is an `article` in the Tab order, named by author, intent and status, such as "@carol.lima, price question, queued to send".',
    "J and K move between items from anywhere inside one, except while typing. With the focus on the item itself, Enter sends, E edits and S skips, only on a suggested item and only if `actions` allows it.",
    "The editor takes the focus when it opens and is named after the author. Escape cancels and Save saves, and both return the focus to the item.",
    'Every status change your app makes is announced in a polite live region, one item by name or a batch summed up, such as "1 reply sent, 1 reply was not sent." When it came from an action on that item and the focus fell to the page, the focus returns to the item.',
    "A failed item shows its reason in a `status` role. The platform name, shown only as an icon, is in hidden text.",
    'The send button stays focusable while nothing is approved, named "Nothing approved to send". If the batch takes more than a second, it announces "Sending the replies".',
  ],
}
