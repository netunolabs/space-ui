import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "landing-rules",
      title: "Where each dot opens",
      description:
        "`chatLanding(status)` turns the dot into the conversation's landing: amber opens at the end with the request banner expanded, green and red open at the anchor and only green clears the dot. Turn on the switch to pass a saved scroll position, which wins over the rule.",
    },
    {
      id: "router-link",
      title: "With your router's link",
      description:
        '`render` swaps the `<a>` for your router\'s link, which receives `href` and `data-slot`; here a small link calls `navigate` and leaves ⌘-click to the browser. `statusLabel` turns the amber text into "Aguardando sua resposta", and the open agent hides its green dot.',
    },
  ],
  api: [
    {
      component: "SidebarAgentItem",
      description:
        "A 28px link to the agent's conversation, with the avatar, the name and the status dot. It takes the props of a `TooltipTrigger`, such as `onClick`.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The agent's name, the link text.",
        },
        {
          name: "href",
          type: "string",
          required: true,
          description:
            "The address of the conversation. Without it the `<a>` leaves the Tab order and stops being a link.",
        },
        {
          name: "hue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          description: "The agent's color, on the avatar.",
        },
        {
          name: "status",
          type: '"idle" | "waiting" | "working" | "unread" | "failed"',
          default: '"idle"',
          description:
            "What the agent is doing, as the dot and the text of the tooltip.",
          values: [
            {
              name: "idle",
              description: "No dot: nothing new.",
            },
            {
              name: "waiting",
              description:
                "Amber: an approval or an answer waits for the person.",
            },
            {
              name: "working",
              description: "Pulsing blue: the agent is working right now.",
            },
            {
              name: "unread",
              description:
                "Green: something new to see. Hidden while the agent is `current`.",
            },
            {
              name: "failed",
              description:
                "Red: something failed and needs attention. It stays until it is solved.",
            },
          ],
        },
        {
          name: "statusLabel",
          type: "string",
          description:
            'Replaces the text of the tooltip and the description, such as "Aguardando sua resposta" for a question.',
        },
        {
          name: "current",
          type: "boolean",
          default: "false",
          description:
            'This agent\'s conversation is open: `aria-current="page"`, the row marked and no green dot.',
        },
        {
          name: "render",
          type: 'ReactElement<{ href?: string; "data-slot"?: string }>',
          description:
            "Another element in place of the `<a>`, such as your router's link. It receives `href` and `data-slot`.",
        },
      ],
    },
    {
      component: "chatLanding",
      description:
        "A function, not a component: `chatLanding(status, savedScrollTop?)` returns `{ initialScroll, bannerOpen, clearsDot }`. Pass `initialScroll` to the `ConversationColumn`, `bannerOpen` to the banner's `defaultOpen`, and set the status to `idle` when `clearsDot`. `sidebarAgentStatusLabel(status)` gives the default text of each status.",
      props: [
        {
          name: "status",
          type: '"idle" | "waiting" | "working" | "unread" | "failed"',
          required: true,
          description:
            '`unread` and `failed` open at the `"anchor"`, the "Novas" divider or the error; the others open at the end. Only `waiting` expands the banner and only `unread` clears the dot.',
        },
        {
          name: "savedScrollTop",
          type: "number",
          description:
            "The position the person left this conversation at in the session. It becomes `initialScroll` and wins over the rule.",
        },
      ],
    },
  ],
  accessibility: [
    "Each item is a real link, so it can open in a new tab and shows up in the screen reader's list of links; `href` is required for that.",
    'The dot is only color. The tooltip stays in the DOM and describes the link, so screen readers hear the name and then the state, such as "Aguardando sua aprovação".',
    'The open agent gets `aria-current="page"`, and the row is marked for sighted users too.',
    "The focus ring is drawn inside the row, so it is not clipped by the sidebar's edges.",
    "The working dot pulses only while it is on screen, and stops under reduced motion.",
  ],
}
