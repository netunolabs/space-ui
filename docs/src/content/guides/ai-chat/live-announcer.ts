import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "reply-mode",
      title: "First sentence or the whole reply",
      description:
        '`reply` takes the markdown of the answer. With `replyMode="first-sentence"` the reader hears "Resposta pronta:" and the first sentence after the heading; `full` reads every heading, paragraph and item, without the markdown marks. A new `turnId` for each request lets the same reply be announced again.',
    },
    {
      id: "blocking-error",
      title: "A long task that fails",
      description:
        '`stillWorkingInterval` is 3 seconds here, so "ainda está trabalhando" repeats while the agent works; the default is 30. When `status` turns to `error`, the `error` text goes to the assertive region and interrupts what the reader is saying.',
    },
    {
      id: "shared-region",
      title: "Your components speak through it",
      description:
        "Inside a `LiveAnnouncer`, `useAnnouncer` from any component, such as `CopyAction` or your own pin button, speaks through its regions instead of mounting another. That is why both show up in the log, which only lists what the `LiveAnnouncer` said. The reply that was there on mount is not announced.",
    },
  ],
  api: [
    {
      component: "LiveAnnouncer",
      description:
        "Wraps the conversation and decides what a screen reader hears about the agent's turn. It renders a `div` with your children and two hidden live regions, and takes the props of a `div` except `ref`.",
      props: [
        {
          name: "agentName",
          type: "string",
          required: true,
          description:
            'Who works, in the sentences: "Mídia paga está trabalhando."',
        },
        {
          name: "status",
          type: '"idle" | "working" | "waiting" | "done" | "error"',
          required: true,
          description: "Where the turn is. Each change can say one sentence.",
          values: [
            { name: "idle", description: "Nothing is happening: silence." },
            {
              name: "working",
              description:
                'The agent started: "Mídia paga está trabalhando.", once per turn, then "Mídia paga ainda está trabalhando." every `stillWorkingInterval`.',
            },
            {
              name: "waiting",
              description:
                'The agent needs the person: "Aprovação necessária:" and the `request`, assertive.',
            },
            {
              name: "done",
              description:
                'The reply is ready: "Resposta pronta:" and the `reply`, polite.',
            },
            {
              name: "error",
              description:
                'The turn stopped: "Erro:" and the `error`, assertive.',
            },
          ],
        },
        {
          name: "turnId",
          type: "string | number",
          description:
            'Changes with each turn, so "está trabalhando" is said once per turn and the same sentences can be said again in the next one. Without it, a new turn starts when `working` follows `idle`, `done` or `error`.',
        },
        {
          name: "reply",
          type: "string",
          description:
            "The markdown of the finished reply, read with `done`. The marks, code blocks and rules are left out.",
        },
        {
          name: "replyMode",
          type: '"first-sentence" | "full"',
          default: '"first-sentence"',
          description: "How much of `reply` is read.",
          values: [
            {
              name: "first-sentence",
              description:
                "Up to the end of the first sentence that is not a heading. The default: the person reads the rest at their pace.",
            },
            {
              name: "full",
              description:
                "Every heading, paragraph, item and table row, as sentences. For short replies or a setting that asks for it.",
            },
          ],
        },
        {
          name: "suggestions",
          type: "number",
          description:
            'How many next steps came with the reply, added to its sentence: "2 sugestões."',
        },
        {
          name: "request",
          type: "string",
          description:
            "What the agent asks to be approved, read with `waiting`.",
        },
        {
          name: "error",
          type: "string",
          description: "What blocked the turn, read with `error`.",
        },
        {
          name: "stillWorkingInterval",
          type: "number",
          default: "30000",
          description:
            'How often, in ms, it says "ainda está trabalhando" while `working`. `Infinity` turns it off.',
        },
        {
          name: "onPendingRequest",
          type: "() => void",
          description:
            "Runs on Alt + A (Option + A on a Mac) while `status` is `waiting`. Move the focus to the approval there.",
        },
        {
          name: "onLatestReply",
          type: "() => void",
          description:
            "Runs on Alt + End while there is a `reply`. Move the focus to the last reply there.",
        },
        {
          name: "onAnnounce",
          type: "(announcement: Announcement) => void",
          description:
            "Receives each sentence said, with `id`, `text`, `priority` and `at` (a `Date.now()`), for a log or a test.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The conversation.",
        },
      ],
    },
    {
      component: "AnnouncementLog",
      description:
        "A list of what the screen reader said, in order, to check the accessibility layer during development or in a demo. It takes the props of a `section`.",
      props: [
        {
          name: "entries",
          type: "Announcement[]",
          required: true,
          description:
            "The sentences, as `onAnnounce` gives them. Each new one scrolls the list to the end.",
        },
        {
          name: "since",
          type: "number",
          description:
            'The start of the turn, as a `Date.now()`. Each sentence then shows how long after it was said, such as "3 s".',
        },
        {
          name: "title",
          type: "string",
          default: '"O que o leitor de tela falou"',
          description: "The heading that names the list.",
        },
        {
          name: "empty",
          type: "ReactNode",
          default: '"Nada ainda."',
          description: "What shows before the first sentence.",
        },
      ],
    },
    {
      component: "AnnouncementBadge",
      description:
        "The label next to each sentence of the log, a `StatusLabel` with a fixed tone and word. It takes the props of `StatusLabel` except `tone` and `children`.",
      props: [
        {
          name: "priority",
          type: '"polite" | "assertive" | "none"',
          required: true,
          description: "How the sentence was said.",
          values: [
            {
              name: "polite",
              description: 'Blue "Espera a vez": it waited for a pause.',
            },
            {
              name: "assertive",
              description: 'Amber "Interrompe": it cut in.',
            },
            {
              name: "none",
              description: 'Gray "Nada": nothing was said, the silence.',
            },
          ],
        },
      ],
    },
  ],
  accessibility: [
    'It renders two visually hidden live regions, one `aria-live="polite"` and one `aria-live="assertive"`, both `aria-atomic`. The text of the conversation is not in them, so a reply is not read word by word while it arrives.',
    "Only changes are spoken: the state the conversation opens with stays silent. Working and a ready reply wait for a pause; an approval or a blocking error interrupts.",
    "Each sentence is written 100 ms after the region empties, so the same sentence twice is read twice, and sentences that arrive in those 100 ms are read together. It leaves the region after 5 seconds, so the virtual cursor does not find old announcements.",
    "Alt + A runs `onPendingRequest` only while the status is `waiting`, and Alt + End runs `onLatestReply` only when there is a reply; otherwise the keys go on as usual, so Option + A still types on a Mac. They work with the focus inside the conversation or on the page body.",
    "Inside it, every `useAnnouncer` speaks through its polite region, so the copy buttons, the offline bar and your own components do not mount regions of their own.",
    "The `AnnouncementLog` is a `section` named by its title. When the list scrolls, it joins the Tab order so it can be scrolled with the keyboard, and with reduced motion new entries appear without the fade and the smooth scroll.",
  ],
}
