"use client"

import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts"
import * as React from "react"

import { useChange } from "./chat-hooks"

/* The composer buttons keep the cursor in the editor: mousedown does not steal focus. */
const keepEditorFocus = (event: React.MouseEvent) => event.preventDefault()

type FocusGetter = () => HTMLElement | null | undefined

/* After a choice, focus goes to the editor; Esc and a click outside return it to the trigger. */
function useChoiceFocus(editor?: FocusGetter, fallback?: FocusGetter) {
  const chose = React.useRef(false)
  return {
    opened: () => {
      chose.current = false
    },
    chosen: () => {
      chose.current = true
    },
    finalFocus: () =>
      (chose.current ? editor?.() : undefined) ?? fallback?.() ?? null,
  }
}

const interactive =
  "button, a, input, textarea, select, label, [role], [tabindex], [contenteditable]"

const focusFromChrome =
  (disabled: boolean | undefined, focus: () => void) =>
  (event: React.PointerEvent) => {
    const target = event.target as Element
    if (disabled || target.closest(interactive)) return
    event.preventDefault()
    focus()
  }

function useModifierHeld(enabled: boolean) {
  const [held, setHeld] = React.useState(false)
  React.useEffect(() => {
    if (!enabled) return
    const sync = (event: KeyboardEvent) =>
      setHeld(event.metaKey || event.ctrlKey)
    const release = () => setHeld(false)
    window.addEventListener("keydown", sync)
    window.addEventListener("keyup", sync)
    window.addEventListener("blur", release)
    return () => {
      window.removeEventListener("keydown", sync)
      window.removeEventListener("keyup", sync)
      window.removeEventListener("blur", release)
    }
  }, [enabled])
  return enabled && held
}

/* The shortcut focuses the editor; with the command key held and focus elsewhere, the hint shows. */
function useFocusShortcut(shortcut: string | null, focus: () => void) {
  const [focused, setFocused] = React.useState(false)
  const held = useModifierHeld(Boolean(shortcut))
  const hint = useShortcutHint(shortcut ?? "")
  useShortcut(shortcut, focus)
  return {
    hint: held && !focused ? hint.text : "",
    aria: shortcut ? hint.ariaKeyshortcuts : undefined,
    focusHandlers: {
      onFocus: () => setFocused(true),
      onBlur: (event: React.FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false)
      },
    },
  }
}

const carriesFiles = (event: React.DragEvent) =>
  Array.from(event.dataTransfer.types).includes("Files")

/* Only drags with a file light up the area; the count holds the highlight while passing over children. */
function useDropZone(enabled: boolean, onFiles: (files: File[]) => void) {
  const [dragging, setDragging] = React.useState(false)
  const depth = React.useRef(0)
  const accepts = (event: React.DragEvent) => enabled && carriesFiles(event)
  return {
    dragging: enabled && dragging,
    handlers: {
      onDragEnter: (event: React.DragEvent) => {
        if (!accepts(event)) return
        event.preventDefault()
        depth.current += 1
        setDragging(true)
      },
      onDragOver: (event: React.DragEvent) => {
        if (!accepts(event)) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "copy"
      },
      onDragLeave: (event: React.DragEvent) => {
        if (!accepts(event)) return
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging(false)
      },
      onDrop: (event: React.DragEvent) => {
        if (!accepts(event)) return
        event.preventDefault()
        depth.current = 0
        setDragging(false)
        const files = Array.from(event.dataTransfer.files)
        if (files.length > 0) onFiles(files)
      },
    },
  }
}

/* The bar covering the actions leaves the DOM with focus inside; without this, focus would fall to the body. */
function useOverlayFocusReturn(covered: boolean, focus: () => void) {
  useChange(covered, (now) => {
    const active = document.activeElement
    if (!now && (!active || active === document.body)) focus()
  })
}

type Handler = (event: never) => void

/* The caller's handlers run before the composer's, like the editor's: neither replaces the other. */
function chainHandlers<T extends Record<string, Handler>>(
  theirs: object,
  own: T,
): T {
  const given = theirs as Record<string, unknown>
  const chained: Record<string, Handler> = { ...own }
  for (const [name, handler] of Object.entries(own)) {
    const first = given[name]
    if (typeof first !== "function") continue
    chained[name] = (event: never) => {
      first(event)
      handler(event)
    }
  }
  return chained as T
}

const composerScope = '[data-slot="composer"], [data-slot="compact-composer"]'

/* Esc works anywhere in the composer, even in the editor, which would otherwise only lose focus. */
function useComposerEscape(
  inside: React.RefObject<HTMLElement | null>,
  onEscape?: () => void,
) {
  const handle = React.useEffectEvent(() => onEscape?.())
  React.useEffect(() => {
    const node = inside.current
    const scope = node?.parentElement?.closest(composerScope) ?? node
    if (!scope) return
    const onKey = (event: Event) => {
      if ((event as KeyboardEvent).key !== "Escape" || event.defaultPrevented)
        return
      event.preventDefault()
      handle()
    }
    scope.addEventListener("keydown", onKey)
    return () => scope.removeEventListener("keydown", onKey)
  }, [inside])
}

/* Inserts as typing, the ui-sdk way: MentionMenu sees the typed @ and ⌘Z undoes it. */
function typeText(
  field: HTMLTextAreaElement,
  from: number,
  to: number,
  text: string,
) {
  field.setSelectionRange(from, to)
  let typed = false
  try {
    typed =
      field.ownerDocument.activeElement === field &&
      // oxlint-disable-next-line typescript/no-deprecated -- only execCommand enters the ⌘Z history; ui-sdk uses the same
      field.ownerDocument.execCommand("insertText", false, text)
  } catch {
    typed = false
  }
  if (typed) return
  field.setRangeText(text, from, to, "end")
  field.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      inputType: "insertText",
      data: text,
    }),
  )
}

export {
  chainHandlers,
  focusFromChrome,
  keepEditorFocus,
  typeText,
  useChoiceFocus,
  useComposerEscape,
  useDropZone,
  useFocusShortcut,
  useOverlayFocusReturn,
}
