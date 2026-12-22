import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "undo",
      title: "Undo",
      description:
        "An `action` puts a button in the toast; pressing it runs `onAction` and closes the toast. Keep the change easy to reverse, as here, and the toast only offers the way back.",
    },
    {
      id: "promise",
      title: "Track a promise",
      description:
        "`toast.promise()` shows one loading toast and turns it into the success or the error when the promise settles. `success` can be a function of the result, and the error can carry a retry `action`. Turn the switch on to see the error.",
    },
    {
      id: "progress",
      title: "Progress and cancel",
      description:
        "`toast.loading()` with your own `id` lets `toast.update()` change that same toast, here a percentage and then the success. `toast.update()` returns `false` once the toast is gone, so the export stops when someone closes it, and `toast.dismiss(id)` closes it from code.",
    },
    {
      id: "top",
      title: "At the top",
      description:
        '`side="top"` puts the stack at the top of the screen, where it does not cover the buttons at the end of a form. The example has its own queue; in your app, set `side` on the one `Toaster` at the root.',
    },
  ],
  api: [
    {
      component: "toast",
      description:
        "A function to call from anywhere, not a component. `toast(title, options)` or `toast(options)` adds a toast and returns its id. `toast.success`, `.info`, `.warning`, `.error` and `.loading` set the type; `toast.promise(promise, { loading, success, error })`, `toast.update(id, options)` and `toast.dismiss(id?)` follow and close it. The options:",
      props: [
        {
          name: "title",
          type: "ReactNode",
          description:
            "The main message, when you pass the options alone. Keep it to a few words.",
        },
        {
          name: "description",
          type: "ReactNode",
          description: "More detail, in a muted line under the title.",
        },
        {
          name: "type",
          type: '"default" | "success" | "info" | "warning" | "error" | "loading"',
          default: '"default"',
          description:
            "What it is about, which sets the icon. The shortcuts such as `toast.success()` set it for you.",
          values: [
            { name: "default", description: "No icon: neutral news." },
            {
              name: "success",
              description: "A check in the primary color: something finished.",
            },
            {
              name: "info",
              description: "An info icon in the muted color: a fact to know.",
            },
            {
              name: "warning",
              description:
                "A triangle in `chart-4`: something needs attention soon.",
            },
            {
              name: "error",
              description:
                "An alert icon in the destructive color: something failed. Announced right away.",
            },
            {
              name: "loading",
              description:
                "A spinner that stays until you update or dismiss the toast.",
            },
          ],
        },
        {
          name: "duration",
          type: "number",
          default: "5000",
          description:
            "How long it shows, in ms. `Infinity` keeps it until dismissed, the default for `loading`. Timers pause while the pointer or focus is on the stack and while the page is hidden.",
        },
        {
          name: "action",
          type: "{ label, onAction?, href?, dismiss? }",
          description:
            "A filled button, such as Undo. A Promise from `onAction` keeps the toast open until it settles; `href` makes it a link.",
        },
        {
          name: "cancel",
          type: "{ label, onCancel? }",
          description:
            "An outline button that runs `onCancel` and closes the toast.",
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "With `false`, the close button disappears and Escape and swipes do nothing. Timers and `toast.dismiss()` still close it.",
        },
        {
          name: "id",
          type: "string",
          description:
            "Your own id. A toast with this id that is still showing is updated instead of added again.",
        },
        {
          name: "priority",
          type: '"polite" | "assertive"',
          description:
            "How screen readers announce it. Errors default to `assertive`, every other type to `polite`.",
          values: [
            {
              name: "polite",
              description: "Waits for a pause in what the reader is saying.",
            },
            {
              name: "assertive",
              description:
                "Interrupts. Keep it for what someone must hear at once.",
            },
          ],
        },
        {
          name: "onDismiss",
          type: "(details) => void",
          description:
            "Runs when it closes. `details.reason` says why, such as `timeout` or `close-press`, and `details.cancel()` keeps it open.",
        },
      ],
    },
    {
      component: "Toaster",
      description:
        "The stack the toasts show in, fixed to the bottom of the viewport, or to the top with `side`. Render it once, near the root of your app: `toast()` only queues, and nothing shows without it.",
      props: [
        {
          name: "side",
          type: '"bottom" | "top"',
          default: '"bottom"',
          description:
            "The edge the stack sits on. It grows away from that edge, and a swipe toward it closes a toast.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"end"',
          description: "Where along that edge the stack sits.",
          values: [
            {
              name: "start",
              description:
                "The left corner, or the right one in right-to-left text.",
            },
            {
              name: "center",
              description: "The middle, for narrow layouts such as mobile.",
            },
            {
              name: "end",
              description:
                "The right corner, away from the main content in most apps.",
            },
          ],
        },
        {
          name: "maxVisible",
          type: "number",
          default: "3",
          description:
            "How many toasts show at once. The rest wait, with their timers stopped, until there is room.",
        },
        {
          name: "expanded",
          type: "boolean",
          default: "false",
          description:
            "Keeps the stack spread out. Otherwise it fans out while the pointer or focus is on it.",
        },
        {
          name: "shortcut",
          type: "string | null",
          default: '"F6"',
          description:
            "The key that moves focus to the newest toast and back. `null` turns it off. When the chat's `QuickNotices` uses the same key, it goes to the stack with the newest toast.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          description:
            "What screen readers hear once an `action` Promise has run for a second. Write it in the page's language.",
        },
        {
          name: "toaster",
          type: "Toaster",
          description:
            "A queue from `createToaster()`, for a second stack with its own toasts. Without it, the stack shows the shared `toast`.",
        },
        {
          name: "aria-label",
          type: "string",
          default: '"Notifications"',
          description: "The name of the notifications landmark.",
        },
      ],
    },
    {
      component: "useToastShortcut",
      description:
        "For a stack you build on the ui-sdk `ToastRegion`, so it shares the key with `Toaster` and `QuickNotices` instead of taking it from them. `useToastShortcut(toaster, shortcut)` returns `shortcut`, which you pass to the region, and `claim`, which you spread on it.",
      props: [
        {
          name: "toaster",
          type: "Toaster",
          required: true,
          description:
            "The queue the region shows, the shared `toast` or one from `createToaster()`.",
        },
        {
          name: "shortcut",
          type: "string | null",
          default: '"F6"',
          description:
            "The key the region asks for. `null` stays out of the sharing.",
        },
      ],
    },
    {
      component: "createToaster",
      description:
        "Creates a separate queue with the same methods as `toast`, for a second `Toaster` that receives it as `toaster`. Most apps never need one.",
      props: [
        {
          name: "duration",
          type: "number",
          default: "5000",
          description:
            "How long its toasts show, unless a toast says otherwise.",
        },
      ],
    },
  ],
  accessibility: [
    "Each toast is announced once through a shared live region, without moving focus: politely by default and assertively for errors. The visible stack is not a live region, so nothing is read twice.",
    'While it has toasts, the stack is a landmark named "Notifications"; change it with `aria-label`.',
    "F6 moves focus to the newest toast and F6 again returns it. Tab goes through the toasts and their buttons, and Escape closes the focused toast.",
    "With the chat's `QuickNotices` on the same page, F6 goes to whichever stack has the newest toast or notice, and F6 again returns even if a newer one arrived in the other stack meanwhile.",
    "Timers pause while the pointer or focus is on the stack, so a toast never disappears while someone reads or reaches it. Give anything that must stay `duration: Infinity`.",
    'The close button is named "Close". The type icons are hidden from screen readers, so the title has to carry the meaning.',
    "While the stack is collapsed, the toasts behind the newest one are `inert`; it fans out on hover or focus.",
    "With reduced motion, the stack only fades: no slide or scale.",
  ],
}
