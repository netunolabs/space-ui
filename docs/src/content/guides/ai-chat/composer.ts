import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "empty-conversation",
      title: "Empty conversation",
      description:
        "`hero` makes the editor taller for a conversation that has not started. The suggestions fill the controlled `value` and call `focus()` on the `apiRef`, so the person can edit before sending.",
    },
    {
      id: "working-agent",
      title: "While the agent works",
      description:
        "`onSubmit` gets `details.now`: Enter queues the message, and ⌘↩ or Ctrl+Enter (or the send menu) sends it into the running work. ↑ in the empty field brings back the last message through `onRecall`. Stopping the agent sends what was queued.",
    },
    {
      id: "reply-limit",
      title: "A second composer with a limit",
      description:
        "`editorProps` reaches the textarea: here `maxLength` and an `aria-describedby` pointing at the counter. `shortcut={null}` leaves ⌘L to the main composer of the page.",
    },
    {
      id: "connect-first",
      title: "Disabled until an account is connected",
      description:
        "`disabled` greys the frame and turns off the editor, Enter and the shortcut, while `end` still takes a button. After connecting, the effect moves the focus to the editor.",
    },
  ],
  api: [
    {
      component: "Composer",
      description:
        "A `form` that never submits on its own, with a textarea that grows, an action row and a drop area for files. Form attributes and handlers pass through and run before the composer's. Set `--composer-max-height` in `style` to change how tall the editor grows, 50% of the screen by default and 70% with `hero`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The name screen readers give the editor, such as "Mensagem para Mídia paga". The placeholder does not name it.',
        },
        {
          name: "placeholder",
          type: "string",
          description:
            "The hint in the empty editor. Change it while the agent works, as in the examples.",
        },
        {
          name: "value",
          type: "string",
          description:
            "The draft, controlled. With it, your app clears the field after `onSubmit`.",
        },
        {
          name: "defaultValue",
          type: "string",
          default: '""',
          description:
            "The starting draft when uncontrolled. The field empties itself after a submit.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          description:
            "Runs on every change to the draft, including `insert()` and `onRecall`.",
        },
        {
          name: "onSubmit",
          type: "(text: string, details: ComposerSubmitDetails) => void",
          description:
            "Runs on Enter with the trimmed text. `details.now` is `true` for ⌘↩ or Ctrl+Enter, which send into the running work instead of the queue. It does not run while `disabled`.",
        },
        {
          name: "canSubmit",
          type: "boolean",
          description:
            "Whether Enter may send. Without it, the draft needs text. Pass `false` while attachments upload, together with the `uploading` of the `SendButton`, or `true` to send attachments with no text.",
        },
        {
          name: "onRecall",
          type: "() => string | undefined",
          description:
            "↑ in an empty draft puts what it returns in the field, usually the last message sent.",
        },
        {
          name: "onFiles",
          type: "(files: File[]) => void",
          description:
            "Gets the files dropped, pasted or picked in the `ComposerMenu`. A pasted text of 5,000 characters or more arrives as the file `Texto colado.txt`. Without it, dropping and pasting files are off.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Greys the frame and turns off the editor, Enter and the focus shortcut, such as for an agent without its account.",
        },
        {
          name: "hero",
          type: "boolean",
          description:
            "For the empty conversation: the editor starts at 88px and grows up to 70% of the screen, instead of 68px and 50%.",
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "Phone layout: 16px text, so iOS does not zoom, and a 64px editor. Enter adds a line, as it does with any coarse pointer; ⌘↩ or Ctrl+Enter still send.",
        },
        {
          name: "start",
          type: "ReactNode",
          description:
            "The left of the action row: the `ComposerMenu` and the `ModelPicker`.",
        },
        {
          name: "end",
          type: "ReactNode",
          description:
            "The right of the action row: the `VoiceButton` and the `SendButton`.",
        },
        {
          name: "tray",
          type: "ReactNode",
          description:
            "Between the editor and the actions, such as `ComposerAttachments`.",
        },
        {
          name: "notice",
          type: "ReactNode",
          description:
            "Above the editor, such as a `TranscriptionError`. It takes the place of the collapse button.",
        },
        {
          name: "overlay",
          type: "ReactNode",
          description:
            "Covers the action row, such as the `RecordingBar`. The actions under it fade out and turn `inert`.",
        },
        {
          name: "onCollapse",
          type: "() => void",
          description:
            'Shows the "Recolher" button in the top corner, for your app to switch to the compact composer.',
        },
        {
          name: "shortcut",
          type: "string | null",
          default: '"mod+l"',
          description:
            "The key that focuses the editor from anywhere: ⌘L on a Mac, Ctrl+L elsewhere. Pass `null` on any other composer of the page.",
        },
        {
          name: "editorProps",
          type: "EditorProps",
          description:
            "Props for the textarea, such as `aria-describedby`, `id`, `name`, `maxLength` and `className`. Its handlers run first, so a `preventDefault()` in `onKeyDown` keeps Enter from sending.",
        },
        {
          name: "apiRef",
          type: "React.Ref<ComposerApi>",
          description:
            "Receives the `ComposerApi`, to focus the editor or insert text from outside.",
        },
        {
          name: "editorRef",
          type: "React.Ref<HTMLTextAreaElement>",
          description:
            "Receives the textarea, such as for the `composerRef` of an `EmptyConversation` or the `textFieldAdapter` of a `MentionMenu`. Pass a `useRef` or a `useCallback`: a new function on every render is called again on every render.",
        },
      ],
    },
    {
      component: "ComposerApi",
      description:
        "What `apiRef` receives. Controls inside the composer get the same object from `useComposer()`, which is how the menu and the send button reach the editor.",
      props: [
        {
          name: "focus",
          type: "() => void",
          description: "Focuses the editor with the caret at the end.",
        },
        {
          name: "insert",
          type: '(text: string, at?: "caret" | "start") => void',
          description:
            'Types text into the draft as if typed, so ⌘Z undoes it, and focuses the editor. `"caret"`, the default, inserts at the caret with a space before when needed and one after when a word follows and the text does not end in one, leaving the caret right after the text, so a `MentionMenu` opens on an @; `"start"` puts it at the beginning, replacing a command already there, so `/briefing ` becomes `/plano `.',
        },
        {
          name: "editor",
          type: "() => HTMLTextAreaElement | null",
          description:
            "The textarea at the moment you call it, such as for a `finalFocus`. To hand the field to another component, use `editorRef`.",
        },
        {
          name: "addFiles",
          type: "(files: File[]) => void",
          description: "Hands files to `onFiles`, as a drop does.",
        },
        {
          name: "announce",
          type: "(text: string) => void",
          description: "Says a text in the composer's live region.",
        },
      ],
    },
  ],
  accessibility: [
    "The editor is a `textarea` named by `label`. The frame is a `form` that never submits on its own, so Enter in a field of a popover inside it does not send the draft.",
    "Enter sends and Shift+Enter adds a line; ⌘↩ or Ctrl+Enter send with `now: true`. With `touch` or a coarse pointer, Enter adds a line. Enter that confirms an IME composition never sends.",
    "Escape leaves the editor, unless a list attached to it, such as the `MentionMenu`, is open: then Escape only closes the list. ↑ in an empty draft brings back what `onRecall` returns, and a click on the empty frame puts the caret at the end of the draft.",
    "`shortcut` focuses the editor from anywhere and is set in `aria-keyshortcuts`. Holding ⌘ or Ctrl with the focus elsewhere shows the key in the corner.",
    "The action row has a polite live region the parts speak through: the send button turning into stop, the recording, an attachment ready or removed.",
    "While `overlay` covers the actions they are `inert`. When it leaves with the focus inside, the focus returns to the editor.",
    'The drop area that reads "Solte para anexar" is hidden from screen readers; the same files also arrive by paste and by the "+" menu.',
  ],
}
