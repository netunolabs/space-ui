import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "question-arrives",
      title: "A question arrives",
      description:
        "With no `questions`, the card starts closed and the header shines while three agents work. Press the button below to push a question: the card opens by itself and the agent's row gets Responder. `renderQuestion` can be any controls, here two buttons; answering removes the question from the list.",
    },
    {
      id: "open-from-outside",
      title: "Opening a question from elsewhere",
      description:
        "With `open` and `question` in your state, a button anywhere in the chat can open the card straight on one question. `renderQuestion` takes a free-text answer here, and each answer leaves a `QuestionRecord` in the conversation.",
    },
  ],
  api: [
    {
      component: "ActiveAgents",
      description:
        "A card above the composer with the agents this one called that are still working, and the questions they have for the person. It also takes the attributes of a `section`.",
      props: [
        {
          name: "agents",
          type: "{ id: string; name: string; hue?: AgentHue; activity: string }[]",
          required: true,
          description:
            'Who is working. `activity` is what each one is doing, in lowercase: "conferindo a reserva de dezembro". The header stacks the first three avatars and counts them all.',
        },
        {
          name: "questions",
          type: "{ id: string; agentId: string; text: string }[]",
          default: "[]",
          description:
            "The questions waiting for an answer, in order. A new one opens the card; remove a question from the list once it is answered.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the card is open. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description:
            "Whether it starts open, when uncontrolled. Without it, it starts open only if there are `questions`.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the header is pressed or a new question opens the card.",
        },
        {
          name: "question",
          type: "string | null",
          description:
            "The `id` of the question shown in the card; `null` shows the list of agents. Pass it with `onQuestionChange`.",
        },
        {
          name: "defaultQuestion",
          type: "string | null",
          default: "null",
          description: "The question shown at first, when uncontrolled.",
        },
        {
          name: "onQuestionChange",
          type: "(id: string | null) => void",
          description:
            "Runs when the person opens a question, steps to another or goes back to the list, and when an answered question gives way to the next.",
        },
        {
          name: "renderQuestion",
          type: "(question: AgentQuestion) => ReactNode",
          description:
            'The answer controls for the open question, such as a `ChoiceQuestion` with `density="compact"`. The question itself is already above them.',
        },
      ],
    },
  ],
  accessibility: [
    'The card is a region named by what is going on, such as "2 agentes trabalhando, 1 precisa de você".',
    "The header is the button that opens and closes the card, with `aria-expanded`. The avatars and the count are hidden from screen readers.",
    'A new question opens the card and is announced in a polite live region: "Controle de verba precisa de você."',
    "Opening a question from the list moves focus to the Agentes trabalhando button that leads back. Escape, from any control in the question, goes back to the list with focus on the row of the agent who asked.",
    'The open question is a `fieldset` whose legend is "agent: question", so the answer controls are named by it. Pergunta anterior and Próxima pergunta stay focusable with `aria-disabled` at the ends, and "1 de 3" is a polite live region.',
    'When an answered question leaves `questions`, "Resposta enviada para …" is announced and focus goes to the first control of the next question, or to the header when none is left.',
    "The shine of the header stops with reduced motion.",
  ],
}
