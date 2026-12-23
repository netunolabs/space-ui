import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "with-reactions-and-replies",
      title: "Reactions and replies below",
      description:
        "`after` takes what goes below the text: here a `ReactionBar` and a `ReplySummary`. `before` does the same above it, for the steps of the work.",
    },
    {
      id: "compact",
      title: "In a narrow column",
      description:
        "`compact` tightens the gaps and drops the side padding, for the replies in a side panel. Use a 24px avatar with it.",
    },
  ],
  api: [
    {
      component: "ThreadMessage",
      description:
        "An `article` with who speaks on the left and the text as running prose, with no bubble. For conversations of many people and agents; for one person and one agent, use `UserMessage` and `AgentMessage`.",
      props: [
        {
          name: "avatar",
          type: "ReactNode",
          required: true,
          description:
            "Who speaks: an avatar or a face at 32px, or 24px with `compact`.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description: "The name of who speaks. It names the message too.",
        },
        {
          name: "tag",
          type: "ReactNode",
          description: 'A label beside the name, such as "Agent".',
        },
        {
          name: "time",
          type: "ReactNode",
          description: "After the name, usually a `ChatTime`.",
        },
        {
          name: "compact",
          type: "boolean",
          description: "Tighter, for a narrow column.",
        },
        {
          name: "actions",
          type: "ReactNode",
          description:
            "The buttons that show on hover and focus, such as `MessageAction`. On touch they go below the message.",
        },
        { name: "before", type: "ReactNode", description: "Above the text." },
        {
          name: "after",
          type: "ReactNode",
          description: "Below the text, such as files, reactions and replies.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The message. A string keeps its line breaks; markup goes in as it is, in the chat's prose.",
        },
      ],
    },
    {
      component: "ThreadDivider",
      description:
        "A heading between two lines, which splits the conversation by day or by any other group.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description: 'The text, such as "Today".',
        },
      ],
    },
  ],
  accessibility: [
    "Each message is an `article` named by who speaks, and the name is a heading, so screen readers can jump from one to the next.",
    "The actions show when the focus enters the message, not only on hover, and stay in the Tab order.",
    "Copying a message leaves out the name, the time and the reactions.",
    "A new message is not announced by itself: use the `Announcer` for what arrives while the person reads.",
  ],
}
