import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "failed-action",
      title: "When the action fails",
      description:
        "A rejected `action` keeps the dialog open, so the user can try again without opening it twice. Catch the error to say what went wrong, then throw it again. This fake request fails every other time.",
    },
    {
      id: "confirm-anywhere",
      title: "confirm() from anywhere",
      description:
        "`await confirm({ title, description, confirmLabel, cancelLabel })` asks from any event handler, with no dialog markup, and resolves `true` when the user agrees. Mount `<ConfirmDialog />` once near the root of your app; here it sits beside the button so the example runs alone.",
    },
    {
      id: "shared-dialog",
      title: "One dialog for many rows",
      description:
        "`createConfirm<Payload>()` gives you your own `confirm` and its `controller`. Pass the controller to one `AlertDialog`, and its content, as a function, reads the row from `state.payload`.",
    },
  ],
  api: [
    {
      component: "AlertDialog",
      description:
        "The root: holds the state and renders no element. It is always modal.",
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
            'Runs when it wants to open or close. `details.returnValue` is `"confirm"` when `AlertDialogAction` closed it, and has no value after Cancel or Escape. `details.cancel()` stops the change.',
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "Whether Escape closes it. A click outside never does, whatever this says.",
        },
        {
          name: "onDismissAttempt",
          type: "({ reason, event }) => void",
          description:
            "Runs when a dismissal was refused: a click outside, or Escape while `dismissible` is false or an `action` runs.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          description:
            "What screen readers hear once an `action` has been running for a second. Write it in the page's language.",
        },
        {
          name: "controller",
          type: "PopupController",
          description:
            "Opens and closes it from code. Pass the `controller` of a `createConfirm()` function to make this dialog answer it.",
        },
      ],
    },
    {
      component: "AlertDialogTrigger",
      description: "The button that opens the dialog.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            'Renders the trigger as another element, such as `<Button variant="destructive" />`. Or style it with `className={buttonVariants()}`.',
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Stops the trigger from opening the dialog.",
        },
        {
          name: "payload",
          type: "unknown",
          description:
            "Data for the content when this trigger opens it, read from `state.payload`.",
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
      component: "AlertDialogContent",
      description:
        "The panel, 28rem wide at most and centered in the browser's top layer, with `AlertDialogBackdrop` behind it. Its children can be a function of the state, to read `payload` and `pending`.",
      props: [
        {
          name: "initialFocus",
          type: '"auto" | "content" | "none" | selector | element',
          default: '"auto"',
          description:
            'Where focus goes when it opens. `"auto"` is the first button, which should be `AlertDialogCancel`.',
        },
        {
          name: "finalFocus",
          type: '"trigger" | "none" | selector | element',
          description:
            "Where focus goes when it closes, such as a neighbor row when the action removed the trigger.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description: "Keeps the content in the page while closed.",
        },
      ],
    },
    {
      component: "AlertDialogHeader",
      description:
        "Stacks the title and the description, centered on small screens.",
      props: [],
    },
    {
      component: "AlertDialogTitle",
      description:
        "An `h2` with the question, such as “Delete this campaign?”. It names the dialog.",
      props: [],
    },
    {
      component: "AlertDialogDescription",
      description:
        "A `p` that says what happens if the user agrees. It describes the dialog.",
      props: [],
    },
    {
      component: "AlertDialogFooter",
      description:
        "The buttons: a row aligned to the end, stacked with the action on top on small screens.",
      props: [],
    },
    {
      component: "AlertDialogAction",
      description:
        'The button that agrees. It closes the dialog with `value="confirm"`.',
      props: [
        {
          name: "variant",
          type: '"default" | "secondary" | "outline" | "ghost" | "quiet" | "raised" | "link" | "destructive"',
          default: '"default"',
          description: "The look of the button, from `buttonVariants`.",
          values: [
            {
              name: "default",
              description:
                "An answer that can be undone, such as pausing or archiving.",
            },
            {
              name: "destructive",
              description:
                "An answer that can't be undone, such as deleting. Say so in the description.",
            },
          ],
        },
        {
          name: "action",
          type: "(event, details) => unknown",
          description:
            "Runs before it closes. A Promise keeps the dialog open while it runs: the button gets `data-pending` and `aria-busy`, and a rejection keeps the dialog open.",
        },
        {
          name: "value",
          type: "string",
          default: '"confirm"',
          description:
            'Sent as `returnValue` to `onOpenChange`. A `createConfirm()` function resolves `true` only for `"confirm"`.',
        },
      ],
    },
    {
      component: "AlertDialogCancel",
      description: "The button that says no. It closes the dialog.",
      props: [
        {
          name: "variant",
          type: '"default" | "secondary" | "outline" | "ghost" | "quiet" | "raised" | "link" | "destructive"',
          default: '"outline"',
          description: "The look of the button, from `buttonVariants`.",
        },
        {
          name: "action",
          type: "(event, details) => unknown",
          description: "Runs before it closes, like the action's.",
        },
        {
          name: "value",
          type: "string",
          description: "Sent as `returnValue` to `onOpenChange`.",
        },
      ],
    },
    {
      component: "AlertDialogBackdrop",
      description:
        "The dim behind the panel. `AlertDialogContent` already renders it.",
      props: [],
    },
    {
      component: "ConfirmDialog",
      description:
        "The brand dialog that answers `confirm()`. Mount it once near the root, beside the `<Toaster />`. Change its look in `alert-dialog.tsx`.",
      attributes: false,
      props: [],
    },
    {
      component: "confirm",
      description:
        "A function, not a component: `await confirm(options)` resolves `true` when the user agrees and `false` on Cancel or Escape. Calls made while one is open wait their turn.",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
          description: "The question.",
        },
        {
          name: "description",
          type: "string",
          description: "What happens if the user agrees.",
        },
        {
          name: "confirmLabel",
          type: "string",
          default: '"Confirmar"',
          description: "The text of the button that agrees.",
        },
        {
          name: "cancelLabel",
          type: "string",
          default: '"Cancelar"',
          description: "The text of the button that says no.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA alert dialog pattern: the panel has the `alertdialog` role, is named by `AlertDialogTitle` and described by `AlertDialogDescription`.",
    "Opening moves focus to the first button in the footer. Put `AlertDialogCancel` first, so a stray Enter says no; on small screens the footer shows it below the action and focus still starts on it.",
    "Tab and Shift+Tab stay inside, and the rest of the page is inert. A click outside never closes it; Escape does, and focus returns to the trigger.",
    "While an `action` runs, its button has `aria-busy`, neither Cancel nor Escape closes the dialog, and after a second screen readers hear `pendingAnnouncement`.",
    "`ConfirmDialog` labels its buttons “Cancelar” and “Confirmar” when the call passes no labels, in Portuguese like the rest of the kit.",
    "The open and close animations turn off with reduced motion.",
  ],
}
