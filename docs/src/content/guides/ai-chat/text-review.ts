import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "saved-decisions",
      title: "Decisions your app keeps",
      description:
        "With `value` and `onValueChange` the decisions live in your state, keyed by each suggestion's `id`, so they can be saved with the draft and restored later. Here the first one comes already accepted, and Restart the review empties the object to bring every suggestion back.",
    },
    {
      id: "post-changed",
      title: "The post changed during the review",
      description:
        "Press Edit the post caption: `stale` puts a warning above the text and reads it aloud. Review again calls `onReviewAgain`; the app answers with the new `segments`, an empty `value` and `stale` off, and the focus moves to the first new suggestion.",
    },
  ],
  api: [
    {
      component: "CopyReview",
      description:
        "The text reviewer's suggestions as tracked changes inside the text, each with a reason, to accept or reject one by one or all at once. It also takes the attributes of a `section`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'Names the region for screen readers, such as "Review of the Holiday Kit caption".',
        },
        {
          name: "segments",
          type: "(string | { id: string; remove: string; insert: string; reason: string })[]",
          required: true,
          description:
            "The text in pieces, in order. A string stays as it is; an object is a suggestion: `remove` leaves, `insert` comes in, and `reason` shows on its bar. Each `id` must be unique.",
        },
        {
          name: "value",
          type: 'Partial<Record<string, "accepted" | "rejected">>',
          description:
            "The decisions, by suggestion `id`. A suggestion that is not in it is still pending. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: 'Partial<Record<string, "accepted" | "rejected">>',
          description: "The decisions it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: CopyDecisions) => void",
          description:
            "Runs with the whole object on every decision, including Accept all and Decline all.",
        },
        {
          name: "mode",
          type: '"changes" | "final"',
          description:
            "Which view the Show toggle shows. Pass it with `onModeChange`.",
          values: [
            {
              name: "changes",
              description:
                "The tracked changes: struck text, inserted text and the bar to decide.",
            },
            {
              name: "final",
              description:
                "The clean text as it would be published, with pending suggestions taken in. The review keys stop.",
            },
          ],
        },
        {
          name: "defaultMode",
          type: '"changes" | "final"',
          default: '"changes"',
          description: "The view it starts in, when uncontrolled.",
        },
        {
          name: "onModeChange",
          type: "(mode: CopyReviewMode) => void",
          description: "Runs when the person switches the view.",
        },
        {
          name: "agentName",
          type: "string",
          default: '"Copy editor"',
          description: "The reviewer named in the header.",
        },
        {
          name: "agentHue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          default: '"aurora"',
          description: "The color of the reviewer's avatar.",
        },
        {
          name: "onApply",
          type: "(text: string) => unknown",
          description:
            "Apply to the post shows up once nothing is pending and sends the final text here. Return a Promise to keep the button spinning until it settles.",
        },
        {
          name: "appliedAt",
          type: "string | number | Date",
          description:
            'When the text went into the post. It replaces Apply to the post with "Applied to the post at 14:36".',
        },
        {
          name: "stale",
          type: "boolean",
          description:
            "The post changed after this review: a warning with Review again shows above the text.",
        },
        {
          name: "onReviewAgain",
          type: "() => void",
          description: "Review again, on the `stale` warning, was pressed.",
        },
      ],
    },
  ],
  accessibility: [
    'Each pending change is a focusable button inside the text. Screen readers hear the old words, ", replace with" and the new ones, with the reason as its description.',
    "Focus or a click on a change opens its bar with Accept and Decline right after it in the Tab order. Escape closes the bar and keeps focus on the change.",
    "Inside the review, J and K move between the pending changes, A accepts and R rejects the open one. A keyboard icon in the header lists these keys in its `title` and in hidden text; the keys stop in the final view and while typing in a field.",
    'After a decision, focus goes to the next pending change, or to Apply to the post when none is left, and a polite live region says how many are left, such as "1 suggestion left".',
    "The Show toggle is a group of radios, Changes and Final text.",
    'The `stale` warning and "Applied to the post" are read aloud when they show up. After Review again, once `stale` turns off, the focus goes to the first pending change, or to Apply to the post, instead of dropping to the page. When neither can take it, as in the final view, it goes to the region that wraps the review.',
    'Copy confirms with "Text copied" and is renamed Copied for a moment.',
  ],
}
