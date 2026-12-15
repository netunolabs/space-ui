"use client"

import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts"
import * as React from "react"

import { useChange } from "./chat-hooks"

/* Os botões do composer não tiram o cursor do editor: o mousedown não rouba o foco. */
const keepEditorFocus = (event: React.MouseEvent) => event.preventDefault()

type FocusGetter = () => HTMLElement | null | undefined

/* Depois de uma escolha o foco vai para o editor; Esc e o clique fora devolvem ao gatilho. */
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

/* O atalho foca o editor; com a tecla de comando apertada e o foco fora, a dica aparece. */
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

/* Só arrastos com arquivo acendem a área; a contagem segura o realce ao passar pelos filhos. */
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

/* A barra que cobre as ações sai do DOM com o foco dentro; sem isso ele cairia no body. */
function useOverlayFocusReturn(covered: boolean, focus: () => void) {
  useChange(covered, (now) => {
    const active = document.activeElement
    if (!now && (!active || active === document.body)) focus()
  })
}

type Handler = (event: never) => void

/* Os handlers de quem usa rodam antes dos do composer, como os do editor: nenhum substitui o outro. */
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

/* Esc vale em qualquer ponto do composer, até no editor, que sem isso só perderia o foco. */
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

/* Insere como digitação, o caminho do ui-sdk: o MentionMenu vê o @ digitado e ⌘Z desfaz. */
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
      // oxlint-disable-next-line typescript/no-deprecated -- só o execCommand entra no histórico do ⌘Z; o ui-sdk usa o mesmo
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
