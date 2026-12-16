import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "custom-reasons",
      title: "Your own reasons",
      description:
        "`reasons` swaps the default list for the ones that fit the agent. A reason with `brandGuide` shows the `brandGuideHref` link when picked. `onSubmit` gets the picked `value`s and the trimmed comment, shown here under the message, and `onUndo` tells the app to drop them.",
    },
    {
      id: "send-failure",
      title: "When sending fails",
      description:
        'A rejected Promise from `onSubmit` keeps the panel open, with the reasons still picked, and shows "Couldn\'t send · Try again". Here only the first send fails: the retry, and any send after it, goes through.',
    },
    {
      id: "saved-rating",
      title: "A rating the app saved",
      description:
        "`value` and `onValueChange` keep the rating in the app, so a reply loaded from history comes back rated. `FeedbackThumbs` and `FeedbackPanel` read the state from `ResponseFeedback`, so they can sit in a row of your own outside `AgentMessage`.",
    },
  ],
  api: [
    {
      component: "ResponseFeedback",
      attributes: false,
      description:
        "Holds the rating and the reasons. It adds no wrapper, only a visually hidden live region after its children. `FeedbackThumbs` and `FeedbackPanel` go anywhere inside it.",
      props: [
        {
          name: "value",
          type: '"up" | "down" | null',
          description:
            "The rating, when the app controls it. `null` is no rating.",
        },
        {
          name: "defaultValue",
          type: '"up" | "down" | null',
          default: "null",
          description: "The starting rating, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: '(rating: "up" | "down" | null) => void',
          description:
            "Runs on every change: a thumb pressed, pressed again to clear it, or the undo.",
        },
        {
          name: "onSubmit",
          type: "(feedback: { reasons: string[]; comment: string }) => unknown",
          description:
            "Sends the reasons of a dislike. Return a Promise to show the spinner; a rejection, or an error thrown at once, shows the failure with a retry. One send runs at a time.",
        },
        {
          name: "onUndo",
          type: "() => void",
          description:
            'Runs when the person presses "Undo" after a send, once the rating is cleared, so the app can delete what it saved.',
        },
        {
          name: "reasons",
          type: "{ value: string; label: string; brandGuide?: boolean }[]",
          default: "feedbackReasons",
          description:
            'The chips of the panel, in order. The default list, exported as `feedbackReasons`, has six, from "Wrong tone for the brand" to "Other".',
        },
        {
          name: "brandGuideHref",
          type: "string",
          description:
            'Where "Update the brand guide" leads. The link shows only when a reason with `brandGuide` is picked.',
        },
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The message with `FeedbackThumbs` in its action bar, and `FeedbackPanel` under it.",
        },
      ],
    },
    {
      component: "FeedbackThumbs",
      description:
        'The two 24px toggle buttons, "Good reply" and "Bad reply", for the `feedback` slot of `AgentMessageActions`. Pressing the pressed one again clears the rating. It must go inside `ResponseFeedback`.',
      attributes: false,
      props: [],
    },
    {
      component: "FeedbackPanel",
      description:
        'Renders nothing until "Bad reply" is pressed. Then it shows the reasons, a comment field and "Cancel" and "Send"; after a send it becomes the line "Feedback sent · Undo". Put it right under the message, inside `ResponseFeedback`.',
      props: [
        {
          name: "onKeyDown",
          type: "KeyboardEventHandler<HTMLElement>",
          description:
            "Runs before the panel's own keys, Escape and Cmd or Ctrl + Enter. Call `event.preventDefault()` to keep them from acting.",
        },
      ],
    },
  ],
  accessibility: [
    'The thumbs are toggle buttons named "Good reply" and "Bad reply" with `aria-pressed`. The pressed one turns into a filled icon, so color is not the only cue.',
    'Pressing "Bad reply" opens the panel, a region named "Why didn\'t this reply help?", and moves focus to the first reason. Each reason is a toggle button with `aria-pressed` and a check.',
    'The comment field is labeled "Tell us more, if you like". Cmd or Ctrl + Enter sends from anywhere in the panel.',
    'Escape or "Cancel" closes the panel, keeps the dislike and returns focus to the "Bad reply" thumb.',
    '"Send" stays focusable with `aria-disabled` and `aria-busy` while the send runs. When a send ends with focus in the panel, focus moves to "Undo"; if the person moved on, it stays where it is.',
    'A polite live region announces each step: "Marked as helpful" or "not helpful", "Rating removed", "Sending the feedback", "Feedback sent", "The feedback couldn\'t be sent" and "Feedback undone".',
  ],
}
