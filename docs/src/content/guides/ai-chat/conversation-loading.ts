import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "failed-to-open",
      title: "When the conversation fails to open",
      description:
        '`ConversationLoadError` says it in red with `onRetry` as the way out, and `ComposerSkeleton` holds the place of a composer that waits for the conversation. "Try again" disappears when the retry starts, so `useRetryFocus` keeps the focus on the pane while the skeleton shows and hands it to the composer at the end.',
    },
    {
      id: "fast-network",
      title: "Nothing flashes on a fast load",
      description:
        "Render `ConversationSkeleton` as soon as the load starts: it stays empty for its `delay`, 200 ms. The conversation on the fast network opens with no skeleton at all; the slow one shows it until the messages arrive. `label` names it for screen readers.",
    },
  ],
  api: [
    {
      component: "ConversationSkeleton",
      description:
        "The shape of a conversation, pulsing while it opens: a message from the person, lines of a reply and work rows.",
      props: [
        {
          name: "delay",
          type: "number",
          default: "200",
          description:
            "Milliseconds before the shape shows. Until then the region is empty, so a quick load does not flash.",
        },
        {
          name: "label",
          type: "string",
          default: '"Loading the conversation"',
          description: "The name screen readers hear.",
        },
      ],
    },
    {
      component: "ConversationCatchUp",
      description:
        "A shining line under the cached messages while the newest ones are fetched.",
      props: [
        {
          name: "delay",
          type: "number",
          default: "1000",
          description: "Milliseconds before the line shows.",
        },
        {
          name: "label",
          type: "string",
          default: '"Fetching the newest messages…"',
          description: "What the line says.",
        },
      ],
    },
    {
      component: "OlderMessages",
      description:
        "The top of a conversation with older pages: the button that loads them, the search, then the start. Your `ref` reaches the region.",
      props: [
        {
          name: "state",
          type: '"idle" | "loading" | "start"',
          default: '"idle"',
          description: "Where the loading of older messages is.",
          values: [
            {
              name: "idle",
              description:
                'Older messages exist: a "Load older messages" button.',
            },
            {
              name: "loading",
              description: 'A spinner and "Fetching older messages…".',
            },
            {
              name: "start",
              description:
                'Nothing older is left: a line with "Start of the conversation" and the day. Move the focus to the first message.',
            },
          ],
        },
        {
          name: "onLoad",
          type: "() => void",
          description:
            "Runs from the button. Set `state` to `loading` and fetch the older page.",
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description:
            'The day of the first message, shown in `start`: "Start of the conversation · Tue, Dec 8".',
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description:
            'The time zone of `startedAt`. A date with no time, such as `"2026-12-08"`, is a calendar day and ignores it.',
        },
        {
          name: "loadLabel",
          type: "string",
          default: '"Load older messages"',
          description: "The label of the button.",
        },
        {
          name: "loadingLabel",
          type: "string",
          default: '"Fetching older messages…"',
          description: "The text while `loading`.",
        },
        {
          name: "startLabel",
          type: "string",
          default: '"Start of the conversation"',
          description: "The text of the `start` line, before the day.",
        },
      ],
    },
    {
      component: "ConversationLoadError",
      description:
        "Takes the place of the conversation when it fails to open: the title in red, what happened and a retry button.",
      props: [
        {
          name: "title",
          type: "string",
          default: '"The conversation couldn\'t open"',
          description: "What failed.",
        },
        {
          name: "description",
          type: "ReactNode",
          description:
            'What happened and whether anything was lost: "Nothing was lost."',
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            "Adds the retry button. The button leaves with the error, so keep the focus somewhere when you retry.",
        },
        {
          name: "retryLabel",
          type: "string",
          default: '"Try again"',
          description: "The label of the retry button.",
        },
      ],
    },
    {
      component: "ComposerSkeleton",
      description:
        "Holds the 124px of the composer while it loads, so the page does not jump when it arrives. It shows at once, with no delay.",
      props: [
        {
          name: "label",
          type: "string",
          default: '"Loading the message box"',
          description: "The name screen readers hear.",
        },
      ],
    },
  ],
  accessibility: [
    "`ConversationSkeleton` and `ComposerSkeleton` are a `status` named by `label`, with the pulsing shapes hidden from screen readers. With reduced motion they stand still.",
    "`ConversationCatchUp` is a `status` whose text appears after the delay, so it is announced only on a slow fetch.",
    "`OlderMessages` is one `status` region that swaps the button, the search and the start, so each change is announced in the same place.",
    "When the button disappears, the focus moves to that region instead of falling to the page; at `start`, move it on to the first message.",
    "`ConversationLoadError` is an `alert`, which interrupts, and says the failure in words as well as in red.",
  ],
}
