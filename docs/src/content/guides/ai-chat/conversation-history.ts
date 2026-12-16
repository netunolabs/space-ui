import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "date-groups",
      title: "Grouped by date",
      description:
        'The list goes from the newest to the oldest, in "Today", "Yesterday", "This week", "Last week" and then month groups, counted from `now` in `timeZone`; another year shows with the month. `attention` lights the amber dot. Open it and type "order" to search, or something that is not there.',
    },
    {
      id: "controlled-open",
      title: "Opening it from the conversation",
      description:
        "With `open` and `onOpenChange` the app decides when the history opens, here from a button in the empty conversation. In the `history` slot of the `AgentHeader` it takes the place of the plain history button.",
    },
  ],
  api: [
    {
      component: "ConversationHistory",
      description:
        'The history button and its popover: a search field, the conversations grouped by date and "New conversation" at the bottom. `groupConversations(conversations, now, { timeZone })` gives the same groups for a list of your own.',
      props: [
        {
          name: "conversations",
          type: "ConversationSummary[]",
          required: true,
          description:
            "The other conversations with this agent, in any order (see `ConversationSummary` below).",
        },
        {
          name: "currentId",
          type: "string",
          description: "The conversation open now: its row is marked.",
        },
        {
          name: "agentName",
          type: "string",
          description:
            'Names the list for screen readers: "Conversations with Instagram support".',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The clock for the groups. Without it, the device's time, checked every minute, and the list waits for hydration on the server.",
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description:
            "The time zone that decides the day of each conversation.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the popover is open, controlled.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the popover starts open.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when the popover opens or closes.",
        },
        {
          name: "onSelect",
          type: "(id: string) => void",
          description:
            "Called with the `id` of the chosen conversation; the popover closes.",
        },
        {
          name: "onNewConversation",
          type: "() => void",
          description: 'Called by "New conversation"; the popover closes.',
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"end"',
          description:
            "How the popover lines up with the button: `end` for a button at the right of the top bar, `start` for one at the left.",
        },
        {
          name: "alignOffset",
          type: "number",
          description: "Moves the popover along that edge, in px.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the history button.",
        },
      ],
    },
    {
      component: "ConversationSummary",
      description: "Each item of `conversations`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "What `onSelect` and `currentId` use.",
        },
        {
          name: "title",
          type: "string",
          required: true,
          description: "The row's text, and what the search looks in.",
        },
        {
          name: "updatedAt",
          type: "string | number | Date",
          required: true,
          description:
            'When the conversation last moved: it decides the group and the time on the row. An invalid date goes to "No date", at the end.',
        },
        {
          name: "attention",
          type: "string",
          description:
            'What the conversation waits on from the person, such as "Waiting for your reply". It lights the amber dot and shows as a hint on the highlighted row.',
        },
      ],
    },
  ],
  accessibility: [
    'The button is named "Past conversations", and the popover carries the same name.',
    'The focus stays in "Search conversations" while ↑ and ↓ move the highlight, Enter opens the highlighted conversation, and Esc clears the search before it closes the popover.',
    'The list is named after the agent. After typing pauses, screen readers hear how many conversations match, such as "2 conversations", and with none, "No conversation with that name" shows in a `status`.',
    "The open conversation has `aria-current`, and a conversation with `attention` is described by that text, so the amber dot is never the only signal.",
    "Choosing a conversation or starting a new one closes the popover and returns the focus to the history button.",
  ],
}
