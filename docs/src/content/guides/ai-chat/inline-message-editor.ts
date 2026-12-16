import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "failed-resend",
      title: "When the resend fails",
      description:
        'Return the request\'s Promise from `onResend`: while it runs, the field is read-only and the button says "Resending". If it rejects, the editor stays open and a toast offers "Try again", which sends what is in the field. Here the first attempt fails.',
    },
    {
      id: "with-attachments",
      title: "A message with attachments",
      description:
        "`attachments` shows the message's files between the text and the buttons, so the person sees what goes along with the new text.",
    },
    {
      id: "restored-edit",
      title: "An edit restored with the page",
      description:
        'When your app reopens an edit the person left unfinished, `autoFocus={false}` keeps focus where it is instead of pulling the page to the field. The next time the person presses "Edit", the editor takes focus as usual.',
    },
  ],
  api: [
    {
      component: "MessageEditor",
      description:
        'Takes the place of the person\'s bubble, at the same width, with "Editing · the conversation restarts from here" above. Pass it as the `editor` of a `UserMessage`. Enter resends, Shift + Enter adds a line and Escape cancels.',
      props: [
        {
          name: "onResend",
          type: "(value: string) => unknown",
          required: true,
          description:
            'Runs with the trimmed text on Enter or "Resend". Return a Promise to keep the editor sending until it settles; a rejection keeps it open with a retry toast.',
        },
        {
          name: "onCancel",
          type: "() => void",
          description:
            'Runs on "Cancel" and on Escape. Usually it turns the message\'s `editing` off.',
        },
        {
          name: "defaultValue",
          type: "string",
          default: '""',
          description:
            "The text it opens with, usually the message as sent, with the cursor at the end.",
        },
        {
          name: "value",
          type: "string",
          description:
            "The text, when your app controls it. Pass it with `onValueChange`.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          description: "Runs on every change to the text.",
        },
        {
          name: "sending",
          type: "boolean",
          description:
            'Forces the "Resending" state for a send the editor did not start, such as one your app tracks elsewhere. Close the editor only when the send succeeds: with `sending` passed and no Promise from `onResend`, the editor waits and says "Message resent" when it closes without "Cancel", even if `sending` turns on a moment later, as with a query library. On a failure, turn `sending` off, keep the editor open and show your error. A send started by a Promise from `onResend` needs no prop.',
        },
        {
          name: "attachments",
          type: "ReactNode",
          description:
            "The message's attachments, between the text and the buttons, usually `MessageAttachments`.",
        },
        {
          name: "autoFocus",
          type: "boolean",
          default: "true",
          description:
            "Moves focus to the end of the text when the editor mounts. Pass `false` for an editor that opens without the person asking, such as with the page.",
        },
      ],
    },
  ],
  accessibility: [
    'The field is a `textarea` named "Edit message". It opens with focus and the cursor at the end of the text, unless `autoFocus` is `false`.',
    "Escape cancels from anywhere in the editor, but not while a resend is running, and not when it closes the candidate window of an input method (Japanese, Chinese, Korean).",
    '"Resend" is disabled while the text is empty. While sending, it reads "Resending" and keeps its Tab stop, and the field turns read-only.',
    'Screen readers hear "Resending the message" when the resend starts and "Message resent" once `onResend` returns or its Promise resolves. With `sending` passed and no Promise, or `sending` still on at that point, "Message resent" waits until the editor closes without "Cancel". Inside a `UserMessage`, that last one goes through the message\'s own region, since the editor leaves the page.',
    'A failure shows an error toast, "The message couldn\'t be edited", with a "Try again" action, and the text stays in the field.',
    'Inside a `UserMessage`, closing the editor returns focus to the "Edit" button when it would otherwise be lost.',
  ],
}
