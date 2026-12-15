import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "saved-decisions",
      title: "Decisions your app keeps",
      description:
        "With `value` and `onValueChange` the decisions live in your state, keyed by each suggestion's `id`, so they can be saved with the draft and restored later. Here the first one comes already accepted, and Recomeçar a revisão empties the object to bring every suggestion back.",
    },
    {
      id: "post-changed",
      title: "The post changed during the review",
      description:
        "Press Editar a legenda do post: `stale` puts a warning above the text and reads it aloud. Revisar de novo calls `onReviewAgain`; the app answers with the new `segments`, an empty `value` and `stale` off, and the focus moves to the first new suggestion.",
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
            'Names the region for screen readers, such as "Revisão da legenda do Kit Natal".',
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
            "Runs with the whole object on every decision, including Aceitar todas and Recusar todas.",
        },
        {
          name: "mode",
          type: '"changes" | "final"',
          description:
            "Which view the Mostrar toggle shows. Pass it with `onModeChange`.",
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
          default: '"Revisor de textos"',
          description: "The reviewer named in the header.",
        },
        {
          name: "agentHue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          default: '"aurora"',
          description: "The color of the reviewer's avatar.",
        },
        {
          name: "onApply",
          type: "(text: string) => unknown",
          description:
            "Aplicar no post shows up once nothing is pending and sends the final text here. Return a Promise to keep the button spinning until it settles.",
        },
        {
          name: "appliedAt",
          type: "string | number | Date",
          description:
            'When the text went into the post. It replaces Aplicar no post with "Aplicado no post às 14:36".',
        },
        {
          name: "stale",
          type: "boolean",
          description:
            "The post changed after this review: a warning with Revisar de novo shows above the text.",
        },
        {
          name: "onReviewAgain",
          type: "() => void",
          description: "Revisar de novo, on the `stale` warning, was pressed.",
        },
      ],
    },
  ],
  accessibility: [
    'Each pending change is a focusable button inside the text. Screen readers hear the old words, ", trocar por" and the new ones, with the reason as its description.',
    "Focus or a click on a change opens its bar with Aceitar and Recusar right after it in the Tab order. Escape closes the bar and keeps focus on the change.",
    "Inside the review, J and K move between the pending changes, A accepts and R rejects the open one. A keyboard icon in the header lists these keys in its `title` and in hidden text; the keys stop in the final view and while typing in a field.",
    'After a decision, focus goes to the next pending change, or to Aplicar no post when none is left, and a polite live region says how many are left, such as "Falta 1 sugestão".',
    "The Mostrar toggle is a group of radios, Alterações and Texto final.",
    'The `stale` warning and "Aplicado no post" are read aloud when they show up. After Revisar de novo, once `stale` turns off, the focus goes to the first pending change, or to Aplicar no post, instead of dropping to the page. When neither can take it, as in the final view, it goes to the region that wraps the review.',
    'Copiar confirms with "Texto copiado" and is renamed Copiado for a moment.',
  ],
}
