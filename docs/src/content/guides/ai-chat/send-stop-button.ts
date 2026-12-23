import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "sending",
      title: "While the message is saved",
      description:
        "`sending` turns the arrow into a spinner and ignores presses until your request answers. `canSubmit` on the `Composer` holds Enter for the same time, so the message is not sent twice. What the person types meanwhile stays in the field, and a failed request keeps the message there.",
    },
    {
      id: "pending-request",
      title: "With a question waiting",
      description:
        '`pendingRequest` makes the button "Send when it finishes": what the person writes waits until they answer the agent. Approving here delivers the waiting messages and puts the focus back in the editor.',
    },
    {
      id: "send-later",
      title: "Schedule or keep as draft",
      description:
        'The chevron opens the send options, and `onOption` gets `"later"` or `"draft"`. Your app opens its own date picker for `"later"`; this one schedules for 9 am tomorrow.',
    },
  ],
  api: [
    {
      component: "SendButton",
      description:
        "The button at the end of the action row, with the send options in a chevron next to it. `data-mode` on the wrapper says what it does now: `send`, `queue`, `sending` or `stop`.",
      props: [
        {
          name: "hasDraft",
          type: "boolean",
          description:
            'There is text or an attachment to send. Without it, the button is dimmed and pressing it says "Write a message".',
        },
        {
          name: "working",
          type: "boolean",
          description:
            "The agent is working. With an empty draft the button becomes stop; with a draft it queues, and the options add sending into the running work.",
        },
        {
          name: "pendingRequest",
          type: "boolean",
          description:
            "A request waits for the person's answer, so what they send goes after it.",
        },
        {
          name: "sending",
          type: "boolean",
          description:
            "Shows a spinner, sets `aria-busy` and ignores presses until it is `false` again.",
        },
        {
          name: "uploading",
          type: "boolean",
          description:
            'Attachments are still uploading: the button is dimmed and its tooltip reads "Sending attachments…". Pass `canSubmit={false}` to the `Composer` at the same time.',
        },
        {
          name: "stopHint",
          type: "string",
          default: '"Stop"',
          description:
            'The tooltip of the stop button, such as "Stop Paid media".',
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "Phone layout: a 40px button without the chevron. Holding it for half a second opens the options as a sheet, and that press does not send.",
        },
        {
          name: "onSend",
          type: "() => void",
          description:
            "Runs on a press in the send and queue modes. Enter in the editor goes through the composer's `onSubmit` instead.",
        },
        {
          name: "onStop",
          type: "() => void",
          description: "Runs on a press in the stop mode.",
        },
        {
          name: "onOption",
          type: "(option: SendOption) => void",
          description: "Runs when the person picks one of the send options.",
          values: [
            {
              name: "now",
              description:
                "Send now to the running work, as ⌘↩ does. Only offered while `working`.",
            },
            {
              name: "later",
              description: "Send later…: open your scheduling.",
            },
            {
              name: "draft",
              description: "Save as draft: keep it without sending.",
            },
          ],
        },
        {
          name: "options",
          type: "boolean",
          default: "true",
          description:
            "`false` takes out the chevron and its menu, for a conversation with no scheduling or drafts.",
        },
        {
          name: "menuOpen",
          type: "boolean",
          description: "Whether the send options are open, controlled.",
        },
        {
          name: "defaultMenuOpen",
          type: "boolean",
          default: "false",
          description: "Whether the send options start open, uncontrolled.",
        },
        {
          name: "onMenuOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the send options open or close.",
        },
        {
          name: "finalFocus",
          type: 'React.ComponentProps<typeof MenuContent>["finalFocus"]',
          description:
            'Where the focus goes when the options close: `"trigger"`, `"none"`, a selector, an element or a function. By default, inside a `Composer`, a choice sends it to the editor and Escape to the chevron.',
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the wrapper `span`.",
        },
      ],
    },
  ],
  accessibility: [
    'The name follows the state: "Send", "Send. Waiting for the attachments", "Send when it finishes", "Sending" or "Stop". Each change of mode is said in the composer\'s live region.',
    "Dimmed, the button keeps its place in the Tab order with `aria-disabled`, so its tooltip can say what is missing; pressing it says the same in the live region.",
    "`aria-keyshortcuts` lists Enter, plus ⌘↩ or Ctrl+Enter when the message would wait for the agent or for an answer. Sending sets `aria-busy`.",
    'The chevron is its own button, "More send options", with a menu the arrow keys move through. It leaves the Tab order when there is nothing to send.',
    "A mouse press does not take the focus from the editor, so the person can keep typing after sending.",
    "With reduced motion, the chevron appears without its width transition.",
  ],
}
