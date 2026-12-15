import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "second-confirmation",
      title: "A second yes",
      description:
        "`useConfirmedAction` puts an alert dialog in front of the approval: Aumentar opens it, Voltar closes it with nothing done, and only the dialog's confirm button resolves the request. The example passes the dialog's texts only above the limit; below it, `undefined` makes Aumentar resolve at once. `RequestNote` says why the second step exists.",
    },
    {
      id: "sending",
      title: "Sending, failing and trying again",
      description:
        "Press Publicar: `busy` puts a spinner in the button and `aria-busy` on the banner while the answer goes out. The first try fails, `error` shows the reason under the body and reads it aloud, and the second try resolves the request.",
    },
    {
      id: "review-toggle",
      title: "Meta, a note and a toggle",
      description:
        "`meta` follows the label in the header, and `note` sits before the chevron. Inside the card, `QuietToggle` switches between the changes and the final text, with the arrow keys too.",
    },
  ],
  api: [
    {
      component: "RequestFrame",
      description:
        "A banner while the request waits, then the record once it is answered. It also takes the attributes of a `section`.",
      props: [
        {
          name: "slot",
          type: "string",
          required: true,
          description:
            "The kind of request, set as `data-request` on the banner and on the record.",
        },
        {
          name: "status",
          type: "string",
          required: true,
          description: "Your state for it, set as `data-status`.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The request in a few words, such as "Aprovação necessária". It names the banner.',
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
            "The body: `RequestTitle`, `RequestDescription`, a `RequestCard`, notes and `RequestActions`.",
        },
        {
          name: "resolved",
          type: "boolean",
          description:
            "Answered: the banner leaves and `resolution` takes its place.",
        },
        {
          name: "resolution",
          type: "ReactNode",
          description:
            "What stays in the conversation after the answer, such as an `ApprovalRecord`.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            "What screen readers hear when it changes, such as the result of the answer. The text it has on mount stays silent.",
        },
        {
          name: "busy",
          type: "boolean",
          description: "The answer is on its way: `aria-busy` on the banner.",
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            'Shows an error box under the body and turns the dot red. Collapsed, the header adds "com erro".',
        },
        {
          name: "errorPoliteness",
          type: '"polite" | "assertive"',
          default: '"polite"',
          description: "How the error is read when it shows up.",
        },
        {
          name: "meta",
          type: "ReactNode",
          description:
            'Something that stays after the label, such as "pedida há 2 h".',
        },
        {
          name: "note",
          type: "ReactNode",
          description: 'A mark before the chevron, such as "Rascunho salvo".',
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "Replaces the dot at the start of the header, such as the initials of who approves.",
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
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the banner opens or collapses.",
        },
        {
          name: "announce",
          type: "boolean",
          default: "true",
          description:
            "Reads the label and the summary when the banner shows up, without taking the focus.",
        },
      ],
    },
    {
      component: "RequestTitle",
      description:
        "What the agent wants to do, in medium weight, up to two lines. It renders a `p`.",
      props: [],
    },
    {
      component: "RequestDescription",
      description: "The details under the title, in muted text.",
      props: [],
    },
    {
      component: "RequestCard",
      description:
        "A bordered box for the content of the request, such as numbers or a preview.",
      props: [],
    },
    {
      component: "RequestNote",
      description: "A short line with an icon, under the card.",
      props: [
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon in the color of the text.",
        },
        {
          name: "tone",
          type: '"muted" | "warning" | "danger"',
          default: '"muted"',
          description: "The color of the line.",
          values: [
            { name: "muted", description: "A tip or a detail." },
            {
              name: "warning",
              description: "A risk to weigh before answering.",
            },
            { name: "danger", description: "Something that will go wrong." },
          ],
        },
      ],
    },
    {
      component: "RequestActions",
      description:
        "The row of buttons at the end of the body: the decline on the left, the rest together on the right.",
      props: [
        {
          name: "start",
          type: "ReactNode",
          description: "The button on the left, the one that declines.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The buttons on the right, ending with the primary one. They wrap together.",
        },
      ],
    },
    {
      component: "RequestButton",
      description:
        "A small `Button` for a request. It takes the props of `Button` except `variant` and `size`.",
      props: [
        {
          name: "look",
          type: '"ghost" | "raised" | "primary"',
          default: '"raised"',
          description: "How strong the button is.",
          values: [
            { name: "ghost", description: "To decline." },
            {
              name: "raised",
              description: "A second option, such as scheduling.",
            },
            { name: "primary", description: "To approve." },
          ],
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon before the text.",
        },
        {
          name: "busy",
          type: "boolean",
          default: "false",
          description:
            "The chosen answer is on its way: a spinner replaces the icon and the button is off.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Turns the button off. It stays in the Tab order, with `aria-disabled`.",
        },
      ],
    },
    {
      component: "RequestResolution",
      description:
        "The record that `RequestFrame` puts in place of the banner: a `div` that can take the focus (`tabIndex={-1}`). Use it on its own when your component swaps the banner for the record.",
      props: [
        {
          name: "focusFrom",
          type: "RefObject<boolean>",
          description:
            "Set it to `true` when the focus was inside what just left: the record takes the focus once. If it unmounts holding the focus, it sets the ref back to `true` for the banner that returns.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The record, such as an `ApprovalRecord`.",
        },
      ],
    },
    {
      component: "QuietToggle",
      description:
        "A 28px segmented control with no track, for the header of a request or a card.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The name of the group.",
        },
        {
          name: "value",
          type: "T",
          required: true,
          description: "The chosen option.",
        },
        {
          name: "onValueChange",
          type: "(value: T) => void",
          required: true,
          description: "Runs with the new option.",
        },
        {
          name: "options",
          type: "{ value: T; label: string }[]",
          required: true,
          description: "The options, in order.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the group.",
        },
      ],
    },
    {
      component: "useConfirmedAction",
      description:
        "`useConfirmedAction(confirmation, action)` returns `[run, dialog]`: call `run` from the approve button and render `dialog` next to it. The first two rows are its arguments.",
      props: [
        {
          name: "confirmation",
          type: "{ title, description?, confirmLabel, cancelLabel? }",
          description:
            'The texts of the alert dialog. `cancelLabel` defaults to "Voltar". Without `confirmation`, `run` calls `action` at once.',
        },
        {
          name: "action",
          type: "() => void",
          required: true,
          description: "What happens after the second yes.",
        },
        {
          name: "run",
          type: "() => void",
          description:
            "Returned. Opens the dialog, or runs `action` when there is no `confirmation`.",
        },
        {
          name: "dialog",
          type: "ReactNode",
          description: "Returned. The alert dialog to render.",
        },
      ],
    },
    {
      component: "useLiveText",
      description:
        "The live region behind `announcement`: `useLiveText(text, slot?)` returns the region to render. It reads `text` each time it changes, not the text it has on mount. The rows are its arguments.",
      props: [
        {
          name: "text",
          type: "string | undefined",
          required: true,
          description:
            "What to read. An empty text or `undefined` says nothing.",
        },
        {
          name: "slot",
          type: "string",
          default: '"request-live"',
          description: "The `data-slot` of the region.",
        },
      ],
    },
  ],
  accessibility: [
    "While it waits, the request is a `section` named by `label`, and its header button opens and collapses the body with `aria-expanded`.",
    "Escape inside the open banner collapses it and moves the focus to the chevron, so the focus never sits in a hidden body.",
    "When the banner shows up, screen readers hear the label and the summary without the focus moving; `announce={false}` keeps a restored request quiet. The Alt+A shortcut belongs to `ChatScreen`, which moves the focus to its own banner.",
    "Answering from inside the banner moves the focus to the record that replaces it, and going back to waiting moves it to the banner again. A request that loads already answered does not take the focus.",
    "`announcement` is read in a polite live region that stays mounted between the banner and the record; the error box has its own live region and describes the header button.",
    "`RequestButton` keeps its place in the Tab order when it is disabled or busy, so the focus does not fall to the page when the answer goes out.",
  ],
}
