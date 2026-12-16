import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "delivery-states",
      title: "Sending, failed and scheduled",
      description:
        '`status` tells each row what to say. "Send now" here marks the message `sending`, which takes its actions away, and removes it once the server answers. A `failed` one offers the same button to try again, and "Change time" calls `onReschedule`, where your app opens its time picker; this one moves it an hour later. `now` fixes the clock of "in 40 min".',
    },
    {
      id: "edit-last",
      title: "Editing the last one from the composer",
      description:
        "`open` and `editingId` can come from your app. Here ↑ in the empty composer opens the queue and edits the last message, from a key handler in the composer's `editorProps`. Enter saves and calls `onEdit` with the new text; Escape cancels.",
    },
    {
      id: "touch",
      title: "On a phone",
      description:
        '`touch` puts the actions of each row behind an "Actions" button, since there is no hover. It turns on by itself with a coarse pointer. `preview` shows the mention pills in the row, while the action names and the editor keep the plain `text`.',
    },
  ],
  api: [
    {
      component: "MessageQueue",
      description:
        "The queue that sits on top of the composer, tucked under it. Each action shows up only when you pass its handler. Empty, it renders nothing.",
      props: [
        {
          name: "messages",
          type: "QueuedMessage[]",
          required: true,
          description:
            "The messages in order. The queue is controlled: update this list in each handler.",
        },
        {
          name: "agentName",
          type: "string",
          description:
            'Who is working. Waiting rows say "Goes out when Paid media finishes".',
        },
        {
          name: "onSendNow",
          type: "(message: QueuedMessage) => void",
          description:
            'Adds "Send now". Mark the message `sending` while it goes, or take it out of `messages`.',
        },
        {
          name: "onEdit",
          type: "(message: QueuedMessage, text: string) => void",
          description:
            'Adds "Edit", which swaps the row for a text field. Receives the new text, trimmed.',
        },
        {
          name: "onReschedule",
          type: "(message: QueuedMessage) => void",
          description:
            'Adds "Change time". Your app picks the time and updates `scheduledAt`.',
        },
        {
          name: "onDelete",
          type: "(message: QueuedMessage) => void",
          description: 'Adds "Delete". Take the message out of `messages`.',
        },
        {
          name: "onReorder",
          type: "(ids: string[]) => void",
          description:
            "Adds the drag handle to each row. Receives the new order of ids after a drop.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the list is open under the header, to control it with `onOpenChange`.",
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
          description: "Runs when the header opens or closes the list.",
        },
        {
          name: "editingId",
          type: "string | null",
          description:
            "The message being edited, to control it with `onEditingIdChange`.",
        },
        {
          name: "defaultEditingId",
          type: "string | null",
          default: "null",
          description: "The message it starts editing, when uncontrolled.",
        },
        {
          name: "onEditingIdChange",
          type: "(id: string | null) => void",
          description:
            "Runs when editing starts, with the id, and when it ends, with `null`.",
        },
        {
          name: "finalFocus",
          type: "() => HTMLElement | null | undefined",
          description:
            "Where focus goes when the last message leaves, usually the composer field: `() => composerApi.current?.editor()`.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "The clock for scheduled messages. Without it, the queue reads the time every 30 seconds.",
        },
        {
          name: "touch",
          type: "boolean",
          description:
            'Puts the actions behind an "Actions" button. Without it, it follows the device\'s `(pointer: coarse)`.',
        },
      ],
    },
    {
      component: "QueuedMessage",
      description: "The shape of each item in `messages`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Unique in the queue; `onReorder` returns these.",
        },
        {
          name: "text",
          type: "string",
          required: true,
          description:
            'The message. It names the actions for screen readers, "Delete: Use photo 2", and fills the editor.',
        },
        {
          name: "preview",
          type: "ReactNode",
          description:
            "What the row shows in place of `text`, such as the text with mention pills.",
        },
        {
          name: "attachments",
          type: "number",
          description: "Adds a clip with the count at the end of the row.",
        },
        {
          name: "status",
          type: '"waiting" | "sending" | "failed" | "scheduled"',
          default: '"waiting"',
          description: "Where the message is on its way to the agent.",
          values: [
            {
              name: "waiting",
              description: "Goes when the agent finishes, as `agentName` says.",
            },
            {
              name: "sending",
              description:
                "On its way: a spinner, and no handle or actions to touch.",
            },
            {
              name: "failed",
              description: 'Did not go: "Couldn\'t send. Try again", in red.',
            },
            {
              name: "scheduled",
              description:
                'Waits for `scheduledAt`: "Scheduled for 15:00 · in 12 min".',
            },
          ],
        },
        {
          name: "scheduledAt",
          type: "Date | number | string",
          description: "When a `scheduled` message goes.",
        },
      ],
    },
  ],
  accessibility: [
    'The queue is a region named "Message queue". Its header is a disclosure button that reads the count, "Queue 2 messages", and the rows form a list.',
    'Each action is named with the message, such as "Delete: Use photo 2 in the carousel", so a list of buttons tells the rows apart. The tooltip shows only the action.',
    "The actions show on hover and on focus, so Tab reaches them. After a send or a delete, focus moves to the same action of a neighbouring row, to the header when no row can take it, and to `finalFocus` when the queue empties.",
    'Sending and deleting are announced: "Sending: …" and "Message deleted from the queue".',
    'To reorder with the keyboard, Space on the "Move" handle picks the message up, the arrows move it, Space drops it and Escape puts it back. Each step is announced with the position.',
    'In the editor, Enter saves, Shift+Enter breaks the line and Escape cancels; both return focus to the row\'s "Edit" button, or to "Actions" with `touch`.',
    'With `touch`, the "Actions" button has `aria-expanded` and reveals the actions just before it, where Shift+Tab reaches them; Escape hides them and returns focus to it.',
  ],
}
