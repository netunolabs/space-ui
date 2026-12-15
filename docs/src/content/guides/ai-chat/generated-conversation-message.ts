import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "notices",
      title: "Notices",
      description:
        "`finished`, `failed` and `needs-you` put the word after the agent and color the icon with the state. With only a `preview`, opening shows the whole line; with children, as in the failure, it shows the full message.",
    },
    {
      id: "routine",
      title: "Scheduled routines",
      description:
        '`lead` replaces the header words with when the routine runs, and `defaultOpen` starts the report open. A routine with no `preview` and no children says "Rodou uma rotina" and has nothing to open; with no `href` or `onOpen`, its agent is plain text.',
    },
    {
      id: "expand-all",
      title: "Opening a whole exchange",
      description:
        "`open` and `onOpenChange` keep each row's state in the app, so one button opens or collapses the whole exchange with an agent. Each row still opens on its own.",
    },
  ],
  api: [
    {
      component: "PeerAgentMessage",
      description:
        "A compact row for what other agents, routines and the system say in the conversation: the header with the agent, then the collapsed preview or the full message. It takes the attributes of a `div`.",
      props: [
        {
          name: "kind",
          type: '"received" | "sent" | "routine" | "finished" | "failed" | "needs-you"',
          default: '"received"',
          description: "What happened. It sets the icon and the header words.",
          values: [
            {
              name: "received",
              description: '"Mensagem de" and the agent: a message from it.',
            },
            {
              name: "sent",
              description: '"Enviada para" and the agent: a message to it.',
            },
            {
              name: "routine",
              description:
                '"Rotina" and the agent, for scheduled work. Say when it runs in `lead`.',
            },
            {
              name: "finished",
              description: 'The agent and "terminou", with a green check.',
            },
            {
              name: "failed",
              description: 'The agent and "falhou", with a red X.',
            },
            {
              name: "needs-you",
              description:
                'The agent and "precisa de você", with a warning triangle, when it waits on a decision.',
            },
          ],
        },
        {
          name: "agent",
          type: "{ label: string; hue?: AgentHue; href?: string; onOpen?: () => void }",
          required: true,
          description:
            "The other agent, shown as a `MentionPill`. `href` or `onOpen` make the pill lead to it; without them it is plain text.",
        },
        {
          name: "lead",
          type: "ReactNode",
          description:
            'Replaces the header words, such as "Rotina semanal · seg, 09:00".',
        },
        {
          name: "preview",
          type: "string",
          description:
            "The message as plain text. Collapsed, it is cut at one line and kept whole in the `title`; open with no children, it shows in full.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            'The full message, such as markdown or attachments, shown when open. With children and no `preview`, the collapsed row says what arrived, such as "Enviou uma mensagem", and opens on click.',
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the full message shows, when the app controls it.",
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
          description: "Runs when the person opens or collapses it.",
        },
      ],
    },
  ],
  accessibility: [
    'The button at the end of the header is named "Mostrar a mensagem inteira", with `aria-expanded` and `aria-controls` pointing to the message. It is faded out until hover, and shows on keyboard focus, while the message is open and on touch screens.',
    "The collapsed preview is a button too, named by its text, with the same `aria-expanded`. Opening from it moves focus to the header button, since the preview goes away.",
    "A click anywhere on the header also opens or collapses the message, as a shortcut for the mouse; the agent's pill keeps its own link.",
    'The icons are hidden from screen readers: the header words, such as "falhou", carry the state.',
    "The height animation and the chevron's turn are off under reduced motion.",
  ],
}
