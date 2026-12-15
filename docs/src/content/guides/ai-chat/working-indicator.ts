import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "thinking",
      title: "While the model thinks",
      description:
        'Pass the reasoning that is arriving in `reasoning` and the line becomes "Pensando…", which the person can open. It stays closed until they do. When the thinking ends, add a `ReasoningRow` for it to the conversation and drop `reasoning`: the line goes back to "Trabalhando…".',
    },
    {
      id: "visibility",
      title: "Only when nothing else shows the work",
      description:
        'Hide it with `visible={false}` while the last row already shows the verb, and when the answer arrives. `label` says what the agent waits for, such as "Esperando o Meta Ads confirmar…". `announcement` is heard once per `turnId`, not at every step.',
    },
    {
      id: "delayed",
      title: "In an empty conversation",
      description:
        "`delay={1500}` shows the line only after 1.5 s of uninterrupted work, so a quick answer arrives without it flashing. The first request answers in 1 s with no indicator; the second shows it until the reply.",
    },
  ],
  api: [
    {
      component: "WorkingIndicator",
      description:
        "The line at the end of the conversation that says the agent is working, with shine and no spinner. It grows in and fades out when `visible` changes.",
      props: [
        {
          name: "visible",
          type: "boolean",
          default: "true",
          description:
            "Shows the line. Hide it while the conversation is idle, a request waits for the person, or the last row already shows a verb.",
        },
        {
          name: "label",
          type: "string",
          default: '"Trabalhando…"',
          description:
            'What the line says, such as what the agent is waiting for: "Esperando o Meta Ads responder…".',
        },
        {
          name: "stopping",
          type: "boolean",
          default: "false",
          description:
            'After the person asks to stop, until the agent confirms: "Parada pedida" with a stop icon. It takes over `label` and `reasoning`.',
        },
        {
          name: "reasoning",
          type: "ReactNode",
          description:
            'The reasoning that is arriving. The line becomes a "Pensando…" row that opens to it.',
        },
        {
          name: "reasoningStartedAt",
          type: "string | number | Date",
          description:
            'When the reasoning started. The time of "Pensando…" shows from 2 s.',
        },
        {
          name: "reasoningOpen",
          type: "boolean",
          description:
            "Whether the reasoning is open, to control it. Closed by default.",
        },
        {
          name: "onReasoningOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the reasoning.",
        },
        {
          name: "delay",
          type: "number",
          default: "0",
          description:
            "Milliseconds of uninterrupted `visible` before the line shows, such as 1500 in an empty conversation.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear when the line shows, such as "Mídia paga está trabalhando". Each text is heard once per `turnId`.',
        },
        {
          name: "turnId",
          type: "string | number",
          description:
            "Changes at each turn, so the same announcement is heard again in the next one.",
        },
      ],
    },
  ],
  accessibility: [
    "The line is text with a shine, never a spinner. With reduced motion the shine stops and the line shows and hides without animation.",
    "Hidden, it has `aria-hidden` and `inert` and no height, so it is out of the accessibility tree and the Tab order.",
    "`announcement` goes through a polite `status` region once per `turnId`. Hiding the line empties the region, and showing it again in the same turn does not repeat it.",
    'With `reasoning`, the line is a "Pensando…" `button` with `aria-expanded`, and Enter or Space opens and closes it.',
    'While stopping, the stop icon is hidden from screen readers and the words "Parada pedida" say it.',
  ],
}
