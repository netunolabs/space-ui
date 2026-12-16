import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "history",
      title: "Requests already decided",
      description:
        "Scrolling back through yesterday, each request is one `ApprovalRecord`. `approved-session` says the yes covers the whole chat, and `reason` explains, in parentheses, why a request was `stopped`.",
    },
    {
      id: "briefing-answers",
      title: "Several answers in one row",
      description:
        "With many questions, `summary` names the row and the body lists each one with its answer. An array answer is joined with commas, and a question with no answer says No answer. Above it, a `waiting` record shines until the person answers.",
    },
    {
      id: "expand-all",
      title: "Opening the answers from outside",
      description:
        "`open` and `onOpenChange` let your app open the records, here all at once from one button. Each row still opens and closes alone, and the button follows them.",
    },
  ],
  api: [
    {
      component: "ApprovalRecord",
      description:
        "The row an approval leaves in the conversation. It has no buttons: the decision happens in the request banner. It also takes the attributes of a `div`.",
      props: [
        {
          name: "status",
          type: '"waiting" | "approved" | "approved-session" | "rejected" | "stopped"',
          required: true,
          description: "What became of the request.",
          values: [
            {
              name: "waiting",
              description:
                'Still open: "Waiting for approval to …", shining like work in progress.',
            },
            {
              name: "approved",
              description: '"Approved by you: …", for a yes to this one.',
            },
            {
              name: "approved-session",
              description:
                '"Approved in this conversation: …", when the yes covers the rest of the chat.',
            },
            {
              name: "rejected",
              description: '"Declined: …".',
            },
            {
              name: "stopped",
              description:
                '"Interrupted: …", when nobody decided, with `reason` saying why.',
            },
          ],
        },
        {
          name: "action",
          type: "string",
          required: true,
          description:
            'What was asked, in the infinitive and lowercase: "publish to Instagram".',
        },
        {
          name: "reason",
          type: "string",
          description:
            'Goes in parentheses after the action once decided, such as "session expired".',
        },
      ],
    },
    {
      component: "QuestionRecord",
      description:
        "The row a question leaves. Answered, it opens to show each question in full and its answer. It also takes the attributes of a `div`.",
      props: [
        {
          name: "status",
          type: '"waiting" | "answered"',
          required: true,
          description: "Whether the person has answered.",
          values: [
            {
              name: "waiting",
              description:
                '"Waiting for an answer: …", shining, with nothing to open.',
            },
            {
              name: "answered",
              description:
                'A row that opens. With one question it reads "Answered: … · answer"; with more, "Answered" and the `summary`.',
            },
          ],
        },
        {
          name: "question",
          type: "string",
          description:
            "The short question for the row. The body shows the full one from `answers`.",
        },
        {
          name: "summary",
          type: "string",
          description:
            'Names the row when there are several questions, such as "4 questions from the briefing". Without it, the row counts them.',
        },
        {
          name: "answers",
          type: "{ question: string; answer?: string | string[] }[]",
          description:
            "Each question and what the person answered. Leave `answer` out for a question left blank.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the answers show. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Whether they show at first, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the row.",
        },
      ],
    },
  ],
  accessibility: [
    "Records are plain text rows with no controls of their own, so they add nothing to the Tab order, except an answered `QuestionRecord`.",
    "The answered `QuestionRecord` is a button with `aria-expanded`: a click, Enter or Space shows and hides the answers below it.",
    "Each row carries its whole text in a `title`, so a line cut by the column width can still be read in full.",
    "The icons are hidden from screen readers; the text says the outcome.",
    "The shine of a waiting row stops with reduced motion, leaving plain muted text, and pauses when the row is off screen.",
  ],
}
