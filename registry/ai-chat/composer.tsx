"use client"

import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"
import { Textarea } from "@/components/ui/textarea"

import { useAnnouncer } from "./announcer"
import { useControllableState, useMediaQuery, useMergedRef } from "./chat-hooks"
import {
  chainHandlers,
  focusFromChrome,
  typeText,
  useDropZone,
  useFocusShortcut,
  useOverlayFocusReturn,
} from "./composer.hooks"
import { ComposerActions, ComposerCorner, DropOverlay } from "./composer.parts"
import { composerText } from "./composer.text"

type ComposerApi = {
  /** Focuses the editor with the cursor at the end. */
  focus: () => void
  /** Puts text at the cursor ("@"), set off by spaces, or at the start, replacing the command already there ("/plan "). */
  insert: (text: string, at?: "caret" | "start") => void
  editor: () => HTMLTextAreaElement | null
  addFiles: (files: File[]) => void
  /** Speaks in the live region of the action row: send turning into stop, the recording, the attachments. */
  announce: (text: string) => void
}

const ComposerContext = React.createContext<ComposerApi | null>(null)

/* The controls inside the composer (the + menu, send) return focus and text through here. */
function useComposer() {
  return React.useContext(ComposerContext)
}

type ComposerSubmitDetails = {
  /** ⌘↩ or Ctrl+Enter: sends now to the work in progress instead of queueing. */
  now: boolean
}

type EditorProps = Omit<
  React.ComponentProps<typeof Textarea>,
  | "ref"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "onSubmit"
  | "submitShortcut"
  | "autoResize"
  | "disabled"
  | "placeholder"
>

type ComposerProps = Omit<
  React.ComponentProps<"form">,
  "onSubmit" | "defaultValue" | "children"
> & {
  /** The name of the field for screen readers: "Message to Paid media". */
  label: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Enter on a computer, ⌘↩ to send now. Without `value`, the field empties afterwards. */
  onSubmit?: (text: string, details: ComposerSubmitDetails) => void
  /** By default, there is text. Pass `false` while attachments upload, along with send's `uploading`. */
  canSubmit?: boolean
  /** ↑ with an empty draft brings back the last message. */
  onRecall?: () => string | undefined
  /** Files dropped, pasted or picked in the + menu. Without it, pasting and dropping files are off. */
  onFiles?: (files: File[]) => void
  disabled?: boolean
  /** Empty conversation: the field starts at 88px and goes up to 70% of the screen. */
  hero?: boolean
  /** Phone: 16px text, a 64px field and Enter breaking the line. */
  touch?: boolean
  /** On the left of the action row: the + menu and the model picker. */
  start?: React.ReactNode
  /** On the right: the microphone and send. */
  end?: React.ReactNode
  /** Between the editor and the actions: the attachments. */
  tray?: React.ReactNode
  /** Above the editor, like a transcription that failed; takes the place of Collapse. */
  notice?: React.ReactNode
  /** Covers the action row, like the recording bar; the actions below go inert. */
  overlay?: React.ReactNode
  /** Shows "Collapse" in the corner. */
  onCollapse?: () => void
  /** The shortcut that focuses the editor; `null` turns it off. */
  shortcut?: string | null
  /** Passed to the textarea (aria-*, id, name, maxLength); the handlers run before the composer's. */
  editorProps?: EditorProps
  apiRef?: React.Ref<ComposerApi>
  /** The textarea, for EmptyConversation's `composerRef` or the MentionMenu adapter. Use `useRef` or `useCallback`. */
  editorRef?: React.Ref<HTMLTextAreaElement>
}

const PASTE_AS_FILE = 5000

/* Swaps only a word with / and no other slash or dot: /usr/bin and /note.pdf stay, and so does the line break after the command. */
const COMMAND = /^\/[^\s/.]+(?: |(?=\s)|$)/

type DraftInput = Pick<
  ComposerProps,
  "value" | "defaultValue" | "onValueChange" | "onFiles"
> & { announce: (text: string) => void }

function useDraft({
  value,
  defaultValue,
  onValueChange,
  onFiles,
  announce,
}: DraftInput) {
  const editor = React.useRef<HTMLTextAreaElement>(null)
  const caret = React.useRef<number | null>(null)
  const [text, setText] = useControllableState({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
  })
  const change = (next: string, at?: number) => {
    caret.current = at ?? null
    setText(next)
  }
  React.useEffect(() => {
    const node = editor.current
    if (!node || caret.current === null || node.value !== text) return
    node.setSelectionRange(caret.current, caret.current)
    caret.current = null
  }, [text])
  const api: ComposerApi = {
    editor: () => editor.current,
    addFiles: (files) => onFiles?.(files),
    announce,
    focus: () => {
      const node = editor.current
      node?.focus()
      node?.setSelectionRange(node.value.length, node.value.length)
    },
    /* The space after goes in before the text: the last input leaves the cursor right after the @, and the menu opens. */
    insert: (snippet, at = "caret") => {
      const node = editor.current
      if (!node) return
      node.focus()
      const { selectionStart: from, selectionEnd: to, value: now } = node
      if (at === "start")
        return typeText(node, 0, COMMAND.exec(now)?.[0].length ?? 0, snippet)
      const gap = from > 0 && !/\s/.test(now[from - 1]) ? " " : ""
      const pad = !/\s$/.test(snippet) && to < now.length && !/\s/.test(now[to])
      if (pad) typeText(node, to, to, " ")
      typeText(node, from, to, gap + snippet)
    },
  }
  return { editor, text, change, api }
}

type InputOptions = Pick<
  ComposerProps,
  "disabled" | "canSubmit" | "onSubmit" | "onRecall" | "onFiles"
> & {
  draft: ReturnType<typeof useDraft>
  controlled: boolean
  pastedFile: string
  newLineOnEnter: boolean
}

/* Enter sends and ⌘↩ sends now; on touch, Enter alone breaks the line. */
function submitsWith(event: React.KeyboardEvent, newLineOnEnter: boolean) {
  if (event.key !== "Enter" || event.shiftKey || event.altKey) return null
  const now = event.metaKey || event.ctrlKey
  return now || !newLineOnEnter ? { now } : null
}

/* With a list open in the editor (MentionMenu's aria-controls), Esc closes only the list and focus stays. */
const leavesEditor = (event: React.KeyboardEvent<HTMLTextAreaElement>) =>
  event.key === "Escape" && !event.currentTarget.hasAttribute("aria-controls")

/* ↑ when empty brings back the last message, and huge pasted text becomes a file. A caller that
   calls preventDefault first (a mention menu) keeps the key. */
function useComposerInput(options: InputOptions) {
  const { draft, disabled, canSubmit, controlled, onSubmit, onRecall } = options
  const submit = (now: boolean) => {
    const text = draft.text.trim()
    if (disabled || !(canSubmit ?? text.length > 0)) return
    onSubmit?.(text, { now })
    if (!controlled) draft.change("")
  }
  const recall = (event: React.KeyboardEvent) => {
    const last = onRecall?.()
    if (!last) return
    event.preventDefault()
    draft.change(last, last.length)
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.defaultPrevented) return
    const send = submitsWith(event, options.newLineOnEnter)
    if (send) {
      event.preventDefault()
      submit(send.now)
    } else if (leavesEditor(event)) event.currentTarget.blur()
    else if (event.key === "ArrowUp" && !draft.text) recall(event)
  }
  const onPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!options.onFiles || event.defaultPrevented) return
    const files = Array.from(event.clipboardData.files)
    const pasted = event.clipboardData.getData("text/plain")
    if (files.length === 0 && pasted.length < PASTE_AS_FILE) return
    event.preventDefault()
    draft.api.addFiles(
      files.length > 0
        ? files
        : [new File([pasted], options.pastedFile, { type: "text/plain" })],
    )
  }
  return { onKeyDown, onPaste }
}

const field =
  "min-h-17 max-h-[var(--composer-max-height,50dvh)] resize-none scroll-py-3 rounded-none border-0 bg-transparent pt-3 pb-1 pl-4 text-sm leading-[22px] tracking-[-0.005em] [overflow-wrap:anywhere] shadow-none placeholder:text-faint-foreground focus-visible:ring-0 data-disabled:cursor-default data-disabled:opacity-100 md:text-sm dark:bg-transparent pointer-coarse:max-md:text-base data-scrolled:[mask-image:linear-gradient(to_bottom,transparent,var(--foreground)_28px)]"

const touchField = "min-h-16 text-base leading-6 md:text-base"

const chain =
  <E,>(first: ((event: E) => void) | undefined, then: (event: E) => void) =>
  (event: E) => {
    first?.(event)
    then(event)
  }

type EditorPartProps = Pick<
  ComposerProps,
  | "label"
  | "placeholder"
  | "disabled"
  | "hero"
  | "touch"
  | "editorProps"
  | "editorRef"
> & {
  draft: ReturnType<typeof useDraft>
  input: ReturnType<typeof useComposerInput>
  shortcutKeys?: string
  corner: boolean
}

function ComposerEditor({
  label,
  placeholder,
  disabled,
  hero,
  touch,
  editorProps,
  editorRef,
  draft,
  input,
  shortcutKeys,
  corner,
}: EditorPartProps) {
  const [scrolled, setScrolled] = React.useState(false)
  const ref = useMergedRef(draft.editor, editorRef)
  return (
    <Textarea
      {...editorProps}
      ref={ref}
      autoResize
      aria-label={label}
      placeholder={placeholder}
      value={draft.text}
      onValueChange={(next) => draft.change(next)}
      onKeyDown={chain(editorProps?.onKeyDown, input.onKeyDown)}
      onPaste={chain(editorProps?.onPaste, input.onPaste)}
      onScroll={chain(editorProps?.onScroll, (event) =>
        setScrolled(event.currentTarget.scrollTop > 0),
      )}
      disabled={disabled}
      aria-keyshortcuts={shortcutKeys}
      data-scrolled={scrolled || undefined}
      className={cn(
        field,
        corner ? "pr-11" : "pr-4",
        touch && touchField,
        hero && "min-h-22 max-h-[var(--composer-max-height,70dvh)]",
        editorProps?.className,
      )}
    />
  )
}

/* The form never submits on its own: Enter in a popover field inside it must not send the draft. */
function Composer({
  label,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  canSubmit,
  onRecall,
  onFiles,
  disabled,
  hero,
  touch,
  start,
  end,
  tray,
  notice,
  overlay,
  onCollapse,
  shortcut = "mod+l",
  editorProps,
  editorRef,
  apiRef,
  className,
  ...props
}: ComposerProps) {
  const words = useKitText(composerText)
  const live = useAnnouncer("composer-live")
  const draft = useDraft({
    value,
    defaultValue,
    onValueChange,
    onFiles,
    announce: live.announce,
  })
  const drop = useDropZone(!disabled && Boolean(onFiles), draft.api.addFiles)
  const coarse = useMediaQuery("(pointer: coarse)")
  const keys = useFocusShortcut(disabled ? null : shortcut, draft.api.focus)
  useOverlayFocusReturn(Boolean(overlay), draft.api.focus)
  React.useImperativeHandle(apiRef, () => draft.api)
  const input = useComposerInput({
    draft,
    disabled,
    canSubmit,
    controlled: value !== undefined,
    newLineOnEnter: coarse || Boolean(touch),
    onSubmit,
    onRecall,
    onFiles,
    pastedFile: words.pastedFile,
  })
  const handlers = chainHandlers(props, {
    onPointerDown: focusFromChrome(disabled, draft.api.focus),
    ...keys.focusHandlers,
    ...drop.handlers,
  })
  return (
    <ComposerContext.Provider value={draft.api}>
      <form
        data-slot="composer"
        data-disabled={disabled || undefined}
        data-dragging={drop.dragging || undefined}
        data-touch={touch || undefined}
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className={cn(
          "@container/composer relative z-1 rounded-xl bg-background shadow-composer data-disabled:bg-muted",
          className,
        )}
        {...props}
        {...handlers}
      >
        {notice || <ComposerCorner onCollapse={onCollapse} hint={keys.hint} />}
        <ComposerEditor
          label={label}
          placeholder={placeholder}
          disabled={disabled}
          hero={hero}
          touch={touch}
          editorProps={editorProps}
          editorRef={editorRef}
          draft={draft}
          input={input}
          shortcutKeys={keys.aria}
          corner={Boolean(onCollapse)}
        />
        {tray}
        <ComposerActions
          start={start}
          end={end}
          overlay={overlay}
          touch={touch}
          live={live.region}
        />
        {drop.dragging && <DropOverlay />}
      </form>
    </ComposerContext.Provider>
  )
}

export type { ComposerApi, ComposerProps, ComposerSubmitDetails }
export { Composer, composerText, useComposer }
