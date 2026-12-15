import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "browser-events",
      title: "Following the browser",
      description:
        "`useSyncExternalStore` reads `navigator.onLine` and listens to the `online` and `offline` events, so the bar opens by itself. Turn off your network, or pick Offline in the DevTools Network tab, to see it. With no `onRetry` there is no button, and `agentWorking={false}` drops the line about the agent.",
    },
    {
      id: "reconnecting",
      title: "Reconnecting, attempt by attempt",
      description:
        '`status="reconnecting"` is for when your app is trying again on its own. `attempt` and `offlineSince` fill in "tentativa 3" and "há 2 min", and the icon turns amber after 30 seconds. "Tentar agora" calls `onRetry`; while `retrying` is on, the icon spins and the button waits.',
    },
    {
      id: "send-failed",
      title: "A message that did not go",
      description:
        '`OutboxMessage` with `status="failed"` puts "Não enviada · Tentar de novo" under the bubble, in red and at full opacity. Here the retry goes through, and the focus moves to the composer because the button leaves the page.',
    },
  ],
  api: [
    {
      component: "OfflineBanner",
      description:
        "The bar under the conversation header. It stays closed while online and opens with a short slide when the connection drops. It takes the props of a `div`, including `ref`, except `children`.",
      props: [
        {
          name: "status",
          type: '"online" | "offline" | "reconnecting"',
          required: true,
          description: "The state of the connection, as your app knows it.",
          values: [
            {
              name: "online",
              description:
                'The bar is closed. Coming back from offline, it shows "Conectado de novo." for `backDuration` and closes.',
            },
            {
              name: "offline",
              description:
                'The browser has no network: "Sem conexão. Sua mensagem vai quando a internet voltar."',
            },
            {
              name: "reconnecting",
              description:
                'Your app is retrying on its own, such as a socket reconnecting: "Reconectando… tentativa 3", with how long it has been down.',
            },
          ],
        },
        {
          name: "attempt",
          type: "number",
          description:
            'The current attempt. Offline it reads "Ainda sem conexão (tentativa 2)"; reconnecting or retrying, "Reconectando… tentativa 2".',
        },
        {
          name: "retrying",
          type: "boolean",
          default: "false",
          description:
            "An attempt is running, such as after Tentar agora: a spinner takes the place of the icon and the button turns off without leaving the Tab order.",
        },
        {
          name: "offlineSince",
          type: "string | number | Date",
          description:
            'When the connection dropped. After 30 seconds the icon turns amber, and from one minute on `reconnecting` says how long ago, as in "Sem conexão há 2 min". Without it, the bar counts from when it saw the drop.',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock, for tests and server rendering. Without it, the bar keeps its own clock, ticking every second while offline.",
        },
        {
          name: "agentWorking",
          type: "boolean",
          default: "true",
          description:
            'Adds "O agente continua trabalhando." to the offline text before any `attempt`, because the agent goes on in the server. Pass `false` when no turn is running.',
        },
        {
          name: "sentCount",
          type: "number",
          default: "0",
          description:
            'How many queued messages went out when the connection came back: "Conectado de novo. 1 mensagem enviada."',
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            "Adds the Tentar agora button, which calls it. It does not show while online.",
        },
        {
          name: "backDuration",
          type: "number",
          default: "2000",
          description:
            'How long "Conectado de novo" stays, in ms, before the bar closes. `Infinity` keeps it open.',
        },
      ],
    },
    {
      component: "OutboxMessage",
      description:
        "Wraps the person's bubble, usually a `UserMessage`, with a line that says it has not gone yet. It takes the props of a `div`.",
      props: [
        {
          name: "status",
          type: '"queued" | "failed"',
          required: true,
          description: "Why the message is still here.",
          values: [
            {
              name: "queued",
              description:
                'Waiting for the connection: the bubble fades to 60% with a clock and "Na fila".',
            },
            {
              name: "failed",
              description:
                'The send failed: "Não enviada" in red, and the bubble at full opacity.',
            },
          ],
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The bubble, such as `<UserMessage text={text} />`.",
        },
        {
          name: "onEdit",
          type: "() => void",
          description:
            "Adds Editar to a queued message. Your app takes it out of the queue and puts the text back in the composer.",
        },
        {
          name: "onRemove",
          type: "() => void",
          description: "Adds Remover to a queued message.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            "Adds the underlined Tentar de novo button to a failed message. Without it, the line only says the message did not go.",
        },
      ],
    },
  ],
  accessibility: [
    'The bar is not a live region. Only the drop and the return are spoken: "Sem conexão. O que você mandar fica na fila." and "Conectado de novo.", with how many messages went out. If `sentCount` changes while "Conectado de novo" shows, that sentence is said again with the new count. Attempts are not announced.',
    'Inside a `LiveAnnouncer`, those sentences go through the conversation\'s live regions; without one, the bar renders its own polite `role="status"` region, which empties after 2 seconds.',
    "While closed, the content is `aria-hidden` and `inert`, so screen readers and Tab skip it.",
    "Tentar agora is a native button. While `retrying`, it is `aria-disabled` and keeps its place in the Tab order. If it had the focus when the connection came back, the focus moves to the bar itself instead of falling to the page.",
    'The queued and failed lines are text, not only color: the clock and alert icons are hidden from screen readers, and Editar and Remover are named "Editar mensagem na fila" and "Remover mensagem da fila".',
    "With reduced motion, the bar opens and closes without the slide, and the queued bubble fades without a transition.",
  ],
}
