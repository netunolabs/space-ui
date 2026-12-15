import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "export-report",
      title: "Work that takes a while",
      description:
        '`promise` shows a loading notice with a spinner, which has no timer, and turns that same notice into the result when the export ends. If the promise rejected, it would become the error, with a "Tentar de novo" that starts again. Each example on this page has its own queue from `createNotices()`, so their notices do not mix.',
    },
    {
      id: "see-more",
      title: "Long text and the notice center",
      description:
        '`QuickNotices` cuts the description at 4 lines. With `onSeeMore`, a "Ver mais" button shows up on the cut notice; here it opens a controlled `NoticeCenter`, where the history has the whole text.',
    },
    {
      id: "until-answered",
      title: "A notice that waits for an answer",
      description:
        '`duration: Infinity` and `dismissible: false` keep the notice until the person picks "Renovar agora" (the `action`) or "Lembrar amanhã" (the `cancel`): no close button, and Escape and swipes do nothing. The fixed `id` updates it in place when checked twice, and `placement="top-center"` puts the stack under the top bar.',
    },
  ],
  api: [
    {
      component: "QuickNotices",
      description:
        "The stack of notices, fixed to the viewport. Render it once near the root of your app: calling `notices` only queues, and nothing shows without it. Keep notices for what happens outside the conversation, such as a link copied or a post scheduled.",
      props: [
        {
          name: "toaster",
          type: "NoticesToaster",
          default: "notices",
          description:
            "The queue it shows. Pass one from `createNotices()` for a second stack with its own notices.",
        },
        {
          name: "placement",
          type: '"auto" | "bottom-end" | "top-center"',
          default: '"auto"',
          description: "Where the stack sits.",
          values: [
            {
              name: "auto",
              description:
                "The bottom-right corner, moving to the top center below 640px wide.",
            },
            {
              name: "bottom-end",
              description:
                "Always the bottom-right corner, 24px from the edges.",
            },
            {
              name: "top-center",
              description:
                "Centered at the top, under a 48px bar, as on a phone.",
            },
          ],
        },
        {
          name: "onSeeMore",
          type: "(notice: Notice) => void",
          description:
            'Adds "Ver mais" to a notice whose description was cut at 4 lines, and calls it with that notice, usually to open the `NoticeCenter`.',
        },
        {
          name: "maxVisible",
          type: "number",
          default: "3",
          description:
            "How many notices show at once. The others wait, with their timers stopped, until there is room.",
        },
        {
          name: "shortcut",
          type: "string | null",
          default: '"F6"',
          description:
            "The key that moves the focus to the newest notice and back. `null` turns it off. When the kit's `Toaster` uses the same key, it goes to the stack with the newest one.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          default: '"Processando"',
          description:
            "What screen readers hear once an action has been running for a second.",
        },
        {
          name: "aria-label",
          type: "string",
          default: '"Avisos"',
          description: "The name of the landmark the stack becomes.",
        },
        {
          name: "className",
          type: "string | (state) => string",
          description:
            "Classes for the region, added to the stack's own. A function receives the region's `side`, `align` and `toasts`.",
        },
      ],
    },
    {
      component: "notices",
      description:
        "The shared queue, a function to call from anywhere. `notices(title, options)` adds a notice and returns its id; `notices.success`, `.info`, `.warning`, `.error` and `.loading` set the type. `notices.promise(promise, { loading, success, error })` follows a promise in one notice, `notices.update(id, options)` changes one, and `notices.dismiss(id?)` closes one or all. The options:",
      props: [
        {
          name: "title",
          type: "ReactNode",
          description:
            "The main line, which has to say what happened. The first argument of `notices(title, options)` sets it.",
        },
        {
          name: "description",
          type: "ReactNode",
          description:
            "More detail under the title, in muted text and cut at 4 lines.",
        },
        {
          name: "type",
          type: '"default" | "info" | "success" | "warning" | "error" | "loading"',
          default: '"default"',
          description:
            "Sets the icon on the left. The methods such as `notices.success()` set it for you.",
          values: [
            { name: "default", description: "No icon." },
            {
              name: "info",
              description: "An info circle in the icon color: a fact to know.",
            },
            {
              name: "success",
              description: "A green check: something finished.",
            },
            {
              name: "warning",
              description: "An amber triangle: something needs attention soon.",
            },
            {
              name: "error",
              description:
                "A red alert: something failed. Screen readers hear it at once.",
            },
            {
              name: "loading",
              description:
                "A spinner, with no timer: it stays until you update or dismiss it.",
            },
          ],
        },
        {
          name: "duration",
          type: "number",
          default: "4000",
          description:
            "How long it shows, in ms. `Infinity` keeps it until someone closes it. The timer pauses while the pointer or the focus is on the stack.",
        },
        {
          name: "action",
          type: "{ label, onAction?, href?, dismiss? }",
          description:
            'An underlined button under the text, such as "Desfazer". It closes the notice unless `dismiss` is `false`, and a Promise from `onAction` keeps it open until it settles.',
        },
        {
          name: "cancel",
          type: "{ label, onCancel? }",
          description:
            'A second underlined button, such as "Ver", that runs `onCancel` and closes the notice.',
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "With `false`, the close button goes away and Escape and swipes do nothing. The timer and `notices.dismiss()` still close it.",
        },
        {
          name: "id",
          type: "string",
          description:
            "Your own id. A notice with this id that is still showing is updated instead of added again.",
        },
        {
          name: "priority",
          type: '"polite" | "assertive"',
          description:
            "How screen readers announce it: `assertive` for errors and `polite` for the rest, unless you set it.",
        },
        {
          name: "onDismiss",
          type: "(details) => void",
          description:
            "Runs when it closes. `details.reason` says why, such as `timeout` or `swipe`.",
        },
      ],
    },
    {
      component: "NoticeCenter",
      description:
        "The bell for the top bar and its popover with the history of notices, newest first. Keep the history in your app: the queue forgets a notice once it closes.",
      props: [
        {
          name: "notices",
          type: "NoticeItem[]",
          required: true,
          description:
            'The history. Each item has `id`, `type` (`"info"`, `"success"`, `"warning"` or `"error"`), `title`, an optional `description` and `createdAt`, shown as "há 2 min".',
        },
        {
          name: "onDismiss",
          type: "(id: string) => void",
          description:
            "Adds a dismiss button to each item. The focus moves to the next item, or to Fechar when the list empties.",
        },
        {
          name: "onClear",
          type: "() => void",
          description:
            'Adds "Limpar tudo" to the header, turned off while the list is empty.',
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the popover is open. Pass it with `onOpenChange` to open it from code, as from Ver mais.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when it opens or closes.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the relative times, for tests and server rendering.",
        },
      ],
    },
    {
      component: "createNotices",
      description:
        "`createNotices(duration?)` creates a separate queue with the same methods as `notices`, for a second `QuickNotices` that receives it as `toaster`. The row is its argument.",
      props: [
        {
          name: "duration",
          type: "number",
          default: "4000",
          description:
            "How long its notices show, in ms, unless a notice says otherwise.",
        },
      ],
    },
  ],
  accessibility: [
    "Each notice is announced once, without moving the focus: politely, and errors at once. The visible stack is not a live region, so nothing is read twice.",
    'While it has notices, the stack is a landmark named "Avisos".',
    'F6 moves the focus to the newest notice and F6 again brings it back. Tab goes through its buttons, the close button is named "Fechar aviso", and Escape closes the focused notice.',
    "With the kit's `Toaster` on the same page, which shows errors from other chat components, F6 goes to whichever stack has the newest notice or toast, and F6 again brings the focus back even if a newer one arrived in the other stack meanwhile.",
    "The timer stops while the pointer or the focus is on the stack and while the page is hidden, so a notice does not leave while someone reads it.",
    "The type icons are hidden from screen readers: the title has to say what happened.",
    'In the `NoticeCenter`, the bell is a button named "Avisos" that opens a dialog with the same name. Dismissing an item moves the focus to the next one, and its copy and dismiss buttons show on hover, on focus and always on touch screens.',
    "With reduced motion, notices only fade in and out, without rising.",
  ],
}
