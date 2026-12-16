import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "live-call",
      title: "A call from start to answer",
      description:
        "`calling` has no body yet, so the line does not open. When the called agent starts, `working` opens it by itself, with that agent's rows in the `children`, and the body follows the newest row. `returned` keeps it open, with the `answer` under the rows. Each click moves to the next status.",
    },
    {
      id: "failed-or-refused",
      title: "When the call does not work out",
      description:
        '`failed` says "failed" in red, and a click opens it to the `reason`. `refused` says "declined" in amber, and the `answer` gives the other agent\'s reason in its own words; here it starts open with `defaultOpen`.',
    },
    {
      id: "handoff",
      title: "Passing the conversation to another agent",
      description:
        '`AgentHandoff` is the divider for when the speaker changes, not a step inside a reply. `details` adds "What was handed over", which opens what the first agent passed on. `kind="return"` marks the way back.',
    },
    {
      id: "person-handoff",
      title: "When the person calls an agent",
      description:
        "Without `from`, the divider says \"You called in\". While the called agent leads, `handoffPlaceholder` gives the composer's placeholder and `AgentReturnLink` goes in the header's `leading`. Its click is yours: switch the speaker and move the focus to the composer. `announce` tells screen readers who came back.",
    },
  ],
  api: [
    {
      component: "AgentDelegation",
      description:
        "A row in the conversation for one agent calling another. Its body holds the called agent's rows and answer and scrolls past 640px.",
      props: [
        {
          name: "agent",
          type: "DelegatedAgent",
          required: true,
          description:
            "The agent being called, shown as a pill with its avatar.",
        },
        {
          name: "task",
          type: "string",
          description:
            'What was asked, between parentheses after the name, such as "check the limit".',
        },
        {
          name: "status",
          type: '"calling" | "working" | "returned" | "failed" | "refused"',
          default: '"calling"',
          description: "Where the call is.",
          values: [
            {
              name: "calling",
              description:
                '"Calling in", with shine and the time running. The line does not open yet.',
            },
            {
              name: "working",
              description:
                '"Waiting", with shine. Opens by itself to the called agent\'s rows.',
            },
            {
              name: "returned",
              description:
                '"Called in", dimmed, with the `answer` under the rows. Stays as it was, open or closed.',
            },
            {
              name: "failed",
              description:
                '"Call in" with "failed" in red. Its body holds the `reason`.',
            },
            {
              name: "refused",
              description:
                '"Called in" with "declined" in amber. The `answer` says why.',
            },
          ],
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The called agent's rows, such as `WorkRow`s. They can hold another `AgentDelegation`.",
        },
        {
          name: "answer",
          type: "ReactNode",
          description:
            "The called agent's final answer, or its reason to refuse, in 14px prose under the rows.",
        },
        {
          name: "reason",
          type: "ReactNode",
          description: "Why the call failed, in the body.",
        },
        {
          name: "startedAt",
          type: "Date | number | string",
          description:
            "When the call began. While `calling` or `working`, the time runs from it.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "The seconds the call took, once it ended. Under 2 s it is hidden.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed current time for the running clock, for tests and server rendering.",
        },
        {
          name: "verbs",
          type: "Partial<Record<AgentDelegationStatus, string>>",
          description:
            'Other verbs for some statuses, such as `{ returned: "Checked with" }`.',
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the body is open, when the app controls it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open. Without it, it opens when the status becomes `working`.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the body.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the root, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "AgentHandoff",
      description:
        "A divider in the conversation, with a line on each side, for when the agent who speaks changes.",
      props: [
        {
          name: "to",
          type: "DelegatedAgent",
          required: true,
          description: "Who speaks from now on, in bold.",
        },
        {
          name: "from",
          type: "DelegatedAgent",
          description:
            'Who passed the conversation. Without it, the person did: "You called in" or "You went back to".',
        },
        {
          name: "kind",
          type: '"call" | "return"',
          default: '"call"',
          description: "Which way the conversation goes.",
          values: [
            {
              name: "call",
              description: '"called in": a new agent comes in.',
            },
            {
              name: "return",
              description:
                '"handed back to": the conversation goes back to who called.',
            },
          ],
        },
        {
          name: "reason",
          type: "ReactNode",
          description:
            "The line below, with the request or the result in one sentence.",
        },
        {
          name: "details",
          type: "DetailItem[]",
          description:
            "What was handed over, such as the campaign and the budget, opened by a button. The `DetailItem` shape is on the Detail scroll page.",
        },
        {
          name: "detailsLabel",
          type: "string",
          default: '"What was handed over"',
          description: "The text of the button that opens `details`.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether `details` is open, when the app controls it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Whether `details` starts open.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when `details` opens or closes.",
        },
        {
          name: "announce",
          type: "boolean",
          default: "false",
          description:
            'Tells screen readers that the agent came in, or came back, when the divider appears: "Reports joined the conversation". Use it on dividers that appear live, not on history.',
        },
        {
          name: "renderName",
          type: "(agent: DelegatedAgent) => ReactNode",
          description:
            "Renders each agent's name, such as a button that opens its profile in a popover.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the root, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "AgentReturnLink",
      description:
        'The "Back to …" link-styled button for the header, while the agent the person called leads the conversation.',
      props: [
        {
          name: "to",
          type: "DelegatedAgent",
          required: true,
          description: "Who takes the conversation back.",
        },
        {
          name: "onClick",
          type: "MouseEventHandler<HTMLButtonElement>",
          description:
            "Switches the speaker in your app. Move the focus to the composer in it, since the button goes away.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `button`, which also takes the other `button` attributes.",
        },
      ],
    },
    {
      component: "handoffPlaceholder",
      description:
        'A function, not a component: it returns the composer\'s placeholder while the called agent leads, "Talking to Reports".',
      props: [
        {
          name: "agent",
          type: "DelegatedAgent",
          required: true,
          description: "The agent leading the conversation.",
        },
      ],
    },
    {
      component: "DelegatedAgent",
      description: "The shape of an agent in these components.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The agent's name.",
        },
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          required: true,
          description: "The color of the agent's avatar.",
        },
      ],
    },
  ],
  accessibility: [
    "Once it has a body, the row's header is a button with `aria-expanded`, opened by Enter and Space. While `calling`, it is static text.",
    'When the body scrolls, it is a region named after the agent, as in "Budget control\'s work", which Tab reaches to scroll by keyboard.',
    'The states "failed" and "declined" are words, not only colors, and the full sentence stays in the `title` of the header.',
    "`AgentHandoff` is a `note`, and its details button has `aria-expanded`. With `announce`, a polite live region says who came in or came back.",
    "`AgentReturnLink` is a real `button`. It goes away once clicked, so your click handler moves the focus, as to the composer.",
    "The shine of a running verb stops with reduced motion.",
  ],
}
