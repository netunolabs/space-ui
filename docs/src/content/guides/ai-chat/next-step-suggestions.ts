import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "after-streaming",
      title: "After the reply ends",
      description:
        "With `streaming` the row stays out, and it rises in when the turn ends. Only the first three of the four suggestions show. Each reply gets its own row, here through a `key` per turn, so a row dismissed in one turn comes back in the next.",
    },
    {
      id: "with-composer",
      title: "Wired to the composer",
      description:
        "A click sends: the Promise from `onSelect` keeps a spinner in the chip until it settles. Shift + click passes `edit: true`, and the app puts the text in the composer instead. The row hides while the composer has text, and `finalFocus` sends focus to the composer when the row leaves with focus inside it.",
    },
  ],
  api: [
    {
      component: "NextStepSuggestions",
      description:
        "A row of suggestion chips with a button to dismiss it, under the last reply. It renders a `fieldset` and takes its attributes.",
      props: [
        {
          name: "suggestions",
          type: "string[]",
          required: true,
          description:
            "The next steps, taken from the reply. Only the first three show; with none, the row stays out.",
        },
        {
          name: "streaming",
          type: "boolean",
          default: "false",
          description:
            "The turn is still being written: the row stays out and comes in when it ends.",
        },
        {
          name: "onSelect",
          type: "(text: string, details: { edit: boolean }) => unknown | Promise<unknown>",
          description:
            "Runs on a click. `edit` is true on Shift + click, to put the text in the composer instead of sending it. On a plain click, return a Promise to show a spinner in the chip and hold the others until it settles; if it rejects, the chip comes back and screen readers hear it was not sent. The row handles the rejection, so it does not reach the console or the chip's `error` state, and an agent driving the page through ui-sdk sees the click as done: show your own error in the conversation.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the row shows, when the app controls it, such as hiding it while the person types.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "Whether it starts shown, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs with `false` when the person dismisses the row, with the X or Escape.",
        },
        {
          name: "announce",
          type: "boolean",
          default: "true",
          description:
            'Tells screen readers how many suggestions came in, such as "3 sugestões de próximo passo".',
        },
        {
          name: "finalFocus",
          type: "RefObject<HTMLElement | null>",
          description:
            "Where focus goes if the row leaves with focus inside it, such as the composer. Without it, the focusable control before the row.",
        },
        {
          name: "onKeyDown",
          type: "KeyboardEventHandler<HTMLFieldSetElement>",
          description:
            "Runs before the row's Escape. Call `event.preventDefault()` to keep the row.",
        },
      ],
    },
  ],
  accessibility: [
    'The row is a `fieldset` named "Sugestões de próximo passo", and each suggestion is a button with its text as the name.',
    'When the row comes in, a polite live region says how many suggestions there are; `announce={false}` turns that off. It also says "Sugestões dispensadas", "Enviando: …" and "Não deu para enviar: …".',
    'Escape on any chip, or the X named "Dispensar sugestões", dismisses the row.',
    "If the row leaves with focus inside it, focus moves to `finalFocus` or to the control before the row, so it never drops to the page.",
    "While a Promise runs, the chosen chip shows a spinner with `aria-busy`, and the other chips are `aria-disabled` but stay focusable.",
    "The chips rise in one after the other, and not at all under reduced motion.",
  ],
}
