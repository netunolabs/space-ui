"use client"

import { cn } from "cn"
import * as React from "react"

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

type ComposerApi = {
  /** Foca o editor com o cursor no fim. */
  focus: () => void
  /** Põe um trecho no cursor ("@"), separado por espaços, ou no começo, trocando o comando que já estiver lá ("/plano "). */
  insert: (text: string, at?: "caret" | "start") => void
  editor: () => HTMLTextAreaElement | null
  addFiles: (files: File[]) => void
  /** Fala na região viva da linha de ações: o enviar que vira parar, a gravação, os anexos. */
  announce: (text: string) => void
}

const ComposerContext = React.createContext<ComposerApi | null>(null)

/* Os controles dentro do composer (menu +, enviar) devolvem o foco e o texto por aqui. */
function useComposer() {
  return React.useContext(ComposerContext)
}

type ComposerSubmitDetails = {
  /** ⌘↩ ou Ctrl+Enter: manda agora para o trabalho em curso, em vez de enfileirar. */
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
  /** O nome do campo para o leitor de tela: "Mensagem para Mídia paga". */
  label: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Enter no computador, ⌘↩ para mandar agora. Sem `value`, o campo se esvazia depois. */
  onSubmit?: (text: string, details: ComposerSubmitDetails) => void
  /** Por padrão, há texto. Passe `false` enquanto anexos sobem, junto do `uploading` do enviar. */
  canSubmit?: boolean
  /** ↑ com o rascunho vazio traz a última mensagem. */
  onRecall?: () => string | undefined
  /** Arquivos soltos, colados ou escolhidos no menu +. Sem ele, colar e soltar arquivos ficam desligados. */
  onFiles?: (files: File[]) => void
  disabled?: boolean
  /** Conversa vazia: o campo começa com 88px e vai até 70% da tela. */
  hero?: boolean
  /** Celular: texto de 16px, campo de 64px e Enter quebrando a linha. */
  touch?: boolean
  /** À esquerda da linha de ações: o menu + e o seletor de modelo. */
  start?: React.ReactNode
  /** À direita: o microfone e o enviar. */
  end?: React.ReactNode
  /** Entre o editor e as ações: os anexos. */
  tray?: React.ReactNode
  /** Acima do editor, como a transcrição que falhou; toma o lugar do Recolher. */
  notice?: React.ReactNode
  /** Cobre a linha de ações, como a barra de gravação; as ações embaixo ficam inertes. */
  overlay?: React.ReactNode
  /** Mostra o "Recolher" no canto. */
  onCollapse?: () => void
  /** O atalho que foca o editor; `null` desliga. */
  shortcut?: string | null
  /** Repassadas ao textarea (aria-*, id, name, maxLength); os handlers rodam antes dos do composer. */
  editorProps?: EditorProps
  apiRef?: React.Ref<ComposerApi>
  /** O textarea, para o `composerRef` do EmptyConversation ou o adaptador do MentionMenu. Use `useRef` ou `useCallback`. */
  editorRef?: React.Ref<HTMLTextAreaElement>
}

const PASTE_AS_FILE = 5000

/* Troca só uma palavra com / sem outra barra nem ponto: /usr/bin e /nota.pdf ficam, e a quebra de linha depois do comando também. */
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
    /* O espaço depois entra antes do trecho: o último input deixa o cursor logo depois do @, e o menu abre. */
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
  newLineOnEnter: boolean
}

/* Enter envia e ⌘↩ manda agora; no toque, Enter sozinho quebra a linha. */
function submitsWith(event: React.KeyboardEvent, newLineOnEnter: boolean) {
  if (event.key !== "Enter" || event.shiftKey || event.altKey) return null
  const now = event.metaKey || event.ctrlKey
  return now || !newLineOnEnter ? { now } : null
}

/* Com uma lista aberta no editor (o aria-controls do MentionMenu), o Esc fecha só a lista e o foco fica. */
const leavesEditor = (event: React.KeyboardEvent<HTMLTextAreaElement>) =>
  event.key === "Escape" && !event.currentTarget.hasAttribute("aria-controls")

/* ↑ no vazio traz a última mensagem e um texto colado enorme vira arquivo. Quem chamou
   preventDefault antes (um menu de menções) fica com a tecla. */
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
        : [new File([pasted], "Texto colado.txt", { type: "text/plain" })],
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

/* O form nunca envia sozinho: um Enter num campo de popover dentro dele não pode mandar o rascunho. */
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
export { Composer, useComposer }
