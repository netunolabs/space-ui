import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "uncontrolled",
      title: "Rows that keep their own state",
      description:
        "Without `saved`, `discarded` or `postRequested` in the ideas, each row keeps what the person clicked. Your app only listens: here `onSavedChange` fills the list under the topics.",
    },
    {
      id: "topic-to-post",
      title: "From topic to post",
      description:
        "Create post turns into Request sent at once and calls `onCreatePost`. When your post is ready, set `post` on the idea: the actions give way to a link to it, with the scheduled time, and `onOpenPost` opens it, here in a dialog.",
    },
    {
      id: "more-topics",
      title: "More topics in a new reply",
      description:
        "When the agent sends more topics in another message, `start` carries on the numbering, so the third topic reads 3 and not 1.",
    },
  ],
  api: [
    {
      component: "ContentIdeas",
      description:
        "A numbered list of topics, each with why it matters now, the evidence, the brand fit and the actions to turn it into a post.",
      props: [
        {
          name: "ideas",
          type: "ContentIdea[]",
          required: true,
          description: "The topics, in order.",
        },
        {
          name: "start",
          type: "number",
          default: "1",
          description:
            "The number of the first topic, as in `<ol>`, to carry on a list from an earlier message.",
        },
        {
          name: "onCreatePost",
          type: "(idea: ContentIdea) => void",
          description:
            "Runs on Create post, to start the post request with the topic attached. The button then reads Request sent and turns off.",
        },
        {
          name: "onSavedChange",
          type: "(idea: ContentIdea, saved: boolean) => void",
          description:
            "Runs when the person saves a topic or takes it out of the saved ones.",
        },
        {
          name: "onDiscardedChange",
          type: "(idea: ContentIdea, discarded: boolean) => void",
          description: "Runs on Discard, and on Undo with `false`.",
        },
        {
          name: "onOpenPost",
          type: "(idea: ContentIdea) => void",
          description: "Runs when the person clicks the post the topic became.",
        },
      ],
    },
    {
      component: "ContentIdea",
      description: "The shape of each topic in `ideas`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Tells the topics apart.",
        },
        {
          name: "title",
          type: "string",
          required: true,
          description:
            "The topic, in bold. It also completes the names of its buttons.",
        },
        {
          name: "reason",
          type: "string",
          description:
            "Why now, in one line. A longer one is cut, and the whole text shows on hover.",
        },
        {
          name: "evidence",
          type: "ContentIdeaEvidence[]",
          description: "The numbers behind the topic, as small tags.",
        },
        {
          name: "fit",
          type: '"high" | "medium" | "low"',
          description:
            "How well the topic fits the brand, as three dots and a word.",
          values: [
            { name: "high", description: "Strong fit, three dots." },
            { name: "medium", description: "Medium fit, two dots." },
            { name: "low", description: "Weak fit, one dot." },
          ],
        },
        {
          name: "cooling",
          type: "string",
          description:
            'A topic losing steam, with a falling arrow: "Falling since yesterday: searches down 28%".',
        },
        {
          name: "saved",
          type: "boolean",
          description:
            "Saved, when your app holds it. Without it, the row keeps it after the click.",
        },
        {
          name: "discarded",
          type: "boolean",
          description:
            "Discarded, when your app holds it: the row shrinks to the struck title and Undo.",
        },
        {
          name: "postRequested",
          type: "boolean",
          description:
            "The post was requested, when your app holds it. Set it to `true` in `onCreatePost`.",
        },
        {
          name: "post",
          type: "{ title: string; scheduledAt?: DateInput }",
          description:
            'The post that came from the topic. The actions give way to "Became the post", its title as a link and, with `scheduledAt`, when it goes out.',
        },
      ],
    },
    {
      component: "ContentIdeaEvidence",
      description: "The shape of each item in `evidence`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The fact, short, such as `searches +340% in 7 days`.",
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon before the label.",
        },
        {
          name: "source",
          type: "number",
          description:
            "The number of the source, the same as in the reply's citations, in superscript.",
        },
      ],
    },
  ],
  accessibility: [
    "The topics are an `<ol>`, so screen readers say the position of each one. The number you see is hidden from them, so it is not read twice.",
    'Every button carries the topic in its name, such as "Create post about Last-minute gifts" and "Discard idea Last-minute gifts".',
    'Save idea is a toggle button with `aria-pressed`. Its name stays "Save idea …" while the visible text changes to Saved.',
    "Request sent stays in the tab order while it is off. When `post` arrives, the focus moves from it to the link that takes its place.",
    "Discarding moves the focus to Undo in the row that took its place, and Undo brings it back to Discard.",
    'The fit is read as text, such as "Strong fit", and the dots are hidden. A source number reads as "source 1".',
  ],
}
