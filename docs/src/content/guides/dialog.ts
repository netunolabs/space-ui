import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "controlled",
      title: "Controlled",
      description:
        "`open` and `onOpenChange` keep the state in your app, to open the dialog from code, such as after a menu choice. Without a `DialogClose`, the footer buttons close it by setting the state.",
    },
    {
      id: "unsaved-changes",
      title: "Unsaved changes",
      description:
        "`dismissible={false}` stops Escape and a click outside while the form has changes, and `onDismissAttempt` tells you someone tried, so you can say what to do. A `DialogClose` still closes it.",
    },
    {
      id: "long-content",
      title: "Long content",
      description:
        '`initialFocus="content"` focuses the panel itself, so reading starts at the top. The panel scrolls when it is taller than the window, and the header scrolls with it.',
    },
    {
      id: "nested-popover",
      title: "A popover inside",
      description:
        "Layers stack: a `Popover` opened inside the dialog closes first on Escape, and the dialog stays open.",
    },
  ],
  api: [
    {
      component: "Dialog",
      description: "The root: holds the state and renders no element.",
      props: [
        {
          name: "open",
          type: "boolean",
          description:
            "Whether it is open. Pass it with `onOpenChange` to control the dialog.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open, details) => void",
          description:
            "Runs when it wants to open or close. `details.reason` says why, `details.cancel()` stops it and `details.returnValue` carries the `value` of the `DialogClose` that closed it.",
        },
        {
          name: "modal",
          type: 'boolean | "trap-focus"',
          default: "true",
          description:
            '`true` makes the page inert and traps focus. `"trap-focus"` traps focus and leaves the page scrollable. `false` is a dialog beside the page.',
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "Whether Escape and a click outside close it. Turn it off while a form has unsaved changes.",
        },
        {
          name: "onDismissAttempt",
          type: "({ reason, event }) => void",
          description: "Runs when a dismissal was refused, to ask what to do.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          description:
            "What screen readers hear once a `DialogClose` action has been running for a second.",
        },
      ],
    },
    {
      component: "DialogTrigger",
      description: "The button that opens the dialog.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            'Renders the trigger as another element, such as `<Button variant="outline" />`.',
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Stops the trigger from opening the dialog.",
        },
        {
          name: "shortcut",
          type: "string",
          description:
            'A key that presses the trigger from anywhere, such as `"mod+k"`. Sets `aria-keyshortcuts`.',
        },
      ],
    },
    {
      component: "DialogContent",
      description:
        "The panel, in the browser's top layer, 32rem wide at most. It brings the backdrop and the close button.",
      props: [
        {
          name: "showCloseButton",
          type: "boolean",
          default: "true",
          description:
            'Shows the X in the corner. Its accessible name is "Fechar".',
        },
        {
          name: "showBackdrop",
          type: "boolean",
          default: "true",
          description: "Renders `DialogBackdrop`, the dim behind the panel.",
        },
        {
          name: "initialFocus",
          type: '"auto" | "content" | "none" | selector | element',
          default: '"auto"',
          description:
            'Where focus goes when it opens. `"auto"` is the first control; `"content"` is the panel itself.',
        },
        {
          name: "finalFocus",
          type: '"trigger" | "none" | selector | element',
          description:
            "Where focus goes when it closes while focus is inside it.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the content in the page while closed, so it keeps its state between opens.",
        },
      ],
    },
    {
      component: "DialogHeader",
      description:
        "Stacks the title and the description, centered on small screens.",
      props: [],
    },
    {
      component: "DialogTitle",
      description:
        "An `h2` that names the dialog. Every dialog needs one; hide it with `sr-only` when the design shows none.",
      props: [],
    },
    {
      component: "DialogDescription",
      description: "A `p` that describes the dialog to screen readers.",
      props: [],
    },
    {
      component: "DialogFooter",
      description:
        "The actions: a row aligned to the end, stacked with the main action on top on small screens.",
      props: [],
    },
    {
      component: "DialogClose",
      description:
        "A button that closes the dialog. Style it with `buttonVariants`.",
      props: [
        {
          name: "action",
          type: "(event, details) => unknown",
          description:
            "Runs before it closes. A Promise keeps the dialog open while it runs: the part gets `data-pending` and `aria-busy`, and a rejection keeps it open.",
        },
        {
          name: "value",
          type: "string",
          description:
            "Sent as `returnValue` to `onOpenChange`, to know which button closed it.",
        },
      ],
    },
    {
      component: "DialogBackdrop",
      description:
        "The dim behind the panel. `DialogContent` renders it unless `showBackdrop` is false.",
      props: [],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA modal dialog pattern: `aria-modal` while it is modal, named by `DialogTitle` and described by `DialogDescription`.",
    'Opening moves focus to the first control, or to the panel with `initialFocus="content"`. Closing returns it to the trigger.',
    "Tab and Shift+Tab stay inside while it is modal, and the rest of the page is inert.",
    "Escape closes the topmost layer only, so a popover or menu inside closes before the dialog.",
    'The close button in the corner is named "Fechar", in Portuguese like the rest of the kit: change it in `dialog.tsx` if your app speaks another language.',
    "While a `DialogClose` action runs, screen readers hear `pendingAnnouncement` after a second, and nothing but your code closes the dialog.",
    "The open and close animations turn off with reduced motion.",
  ],
}
