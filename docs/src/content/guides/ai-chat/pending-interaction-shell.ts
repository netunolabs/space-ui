import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "arrives-while-typing",
      title: "A request arrives while typing",
      description:
        "Send the message and keep typing: a second later the banner shows up above the composer and is read aloud, but the focus and the text stay in the composer. Answering hands the focus back to the composer through its `apiRef`.",
    },
    {
      id: "limited-height",
      title: "Little room above the composer",
      description:
        "The stack above the composer sets `--request-banner-max-height` to the room it has left, here 260px. The body scrolls inside that cap and becomes a Tab stop. Answering swaps the banner for a `RequestResolution`, which takes the focus.",
    },
    {
      id: "restored",
      title: "Restored with the conversation",
      description:
        'A request that was already waiting when the conversation loads passes `announce={false}`, so it is not read again. `leading` swaps the dot for the agent that asks, `meta` keeps how long ago, and the "Depois" button only collapses it through `open`: the request keeps waiting in one line.',
    },
  ],
  api: [
    {
      component: "RequestBanner",
      description:
        "A `section` with a one-line header that opens and collapses the body: the shell of every request above the composer. The body's height stops at `--request-banner-max-height` (50dvh by default), never below 160px nor above 512px. It also takes the attributes of a `section`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The request in a few words, such as "Aprovação necessária" or "3 perguntas". It starts the header and names the `section`.',
        },
        {
          name: "summary",
          type: "string",
          description:
            "The subject, shown after the label only while the banner is collapsed.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The body: `RequestTitle`, `RequestDescription`, a `RequestCard` and `RequestActions`, or your own content. It stays mounted while collapsed, so a half-written answer survives.",
        },
        {
          name: "meta",
          type: "ReactNode",
          description:
            'Muted text after the label that stays open or collapsed, such as "há 3 h".',
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "Replaces the attention dot at the start of the header, such as the avatar of whoever asks or a clock.",
        },
        {
          name: "note",
          type: "ReactNode",
          description:
            'A small mark before the chevron, such as "Rascunho salvo, 1 de 3".',
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            'Shows an error box under the body and turns the dot red. Collapsed, the header adds "com erro" and the box stays only for screen readers.',
        },
        {
          name: "errorPoliteness",
          type: '"polite" | "assertive"',
          default: '"polite"',
          description: "How the error is read when it shows up.",
          values: [
            {
              name: "polite",
              description:
                "Most errors: read after what the screen reader is saying.",
            },
            {
              name: "assertive",
              description:
                "Something already went partly through and needs action now, as in a budget applied in part.",
            },
          ],
        },
        {
          name: "busy",
          type: "boolean",
          description:
            "The answer is on its way: `aria-busy` on the section. Nothing changes on screen, so pass `busy` to the chosen `RequestButton` too.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the body is open. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description:
            "Whether it starts open, when uncontrolled. In a stack, open only the first request.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the header, the chevron or Escape opens or collapses the banner.",
        },
        {
          name: "announce",
          type: "boolean",
          default: "true",
          description:
            "Reads the label and the summary when the banner shows up, and again when they change, without moving the focus. Pass `false` for a request restored with the conversation.",
        },
      ],
    },
  ],
  accessibility: [
    'Each banner is a `section` named by `label`. The header is a button with `aria-expanded` and `aria-controls` pointing at the body, and the chevron next to it, "Mostrar detalhes" or "Ocultar detalhes", does the same.',
    "Escape inside an open banner collapses it and moves the focus to the chevron. Collapsing it in any other way while the focus is in the body does the same, so the focus never stays in hidden content.",
    "When it shows up, the banner reads its label and summary in a polite live region without taking the focus. The banner has no shortcut of its own: inside a `ChatScreen`, Alt+A moves the focus to it from the screen and announces the key with `aria-keyshortcuts`, so a search field or a second chat keeps the key.",
    'When the body has to scroll, it becomes a focusable `region` named after the label, such as "Aprovação necessária: detalhes, com rolagem", so the keyboard can scroll it.',
    "`error` is read in its own live region and describes the header button. `busy` sets `aria-busy` on the section.",
    "The banner does not move the focus after an answer, since it does not know what replaces it: send it to the composer or to a `RequestResolution`, as the examples do, or use `RequestFrame`, which does it for you.",
    "The chevron's turn has no transition when the person prefers reduced motion.",
  ],
}
