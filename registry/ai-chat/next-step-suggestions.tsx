"use client"

import { IconCornerDownRight, IconX } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import { formatCount } from "./chat-format"
import { useControllableState, useMergedRef } from "./chat-hooks"
import { Chip } from "./chip"
import { IconAction } from "./icon-action"

type SuggestionSelect = (
  text: string,
  details: { edit: boolean },
) => unknown | Promise<unknown>

type NextStepSuggestionsProps = Omit<
  React.ComponentProps<"fieldset">,
  "children" | "onSelect"
> & {
  /** Até três próximos passos tirados da resposta; o resto não aparece. */
  suggestions: string[]
  /** O turno ainda escreve: a linha fica de fora e entra quando ele termina. */
  streaming?: boolean
  /** O clique envia; com Shift, `edit` pede o texto no composer. Uma Promise mostra o spinner. */
  onSelect?: SuggestionSelect
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Anuncia ao leitor de tela quantas sugestões entraram. */
  announce?: boolean
  /** Para onde vai o foco se a linha sai com ele dentro. Sem valor, o controle anterior. */
  finalFocus?: React.RefObject<HTMLElement | null>
}

const MAX = 3

const enter =
  "animate-rise reduced-motion:animate-none [animation-delay:calc(var(--i)*30ms)]"

/* A Promise ao Button deixa o chip em `aria-busy`. Ela resolve mesmo na falha, já anunciada: o `error` do Button e o agente do ui-sdk não a veem. */
type ChooseHandler = (
  index: number,
  event: React.MouseEvent,
) => Promise<void> | undefined

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function"
}

function NextStepSuggestions({
  suggestions,
  streaming = false,
  onSelect,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  announce = true,
  ...props
}: NextStepSuggestionsProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [sending, setSending] = React.useState<number | null>(null)
  const { announce: say, region } = useAnnouncer("next-step-announcer")
  const items = suggestions.slice(0, MAX)
  const visible = open && !streaming && items.length > 0

  React.useEffect(() => {
    if (visible && announce)
      say(
        `${formatCount(items.length, "sugestão", "sugestões")} de próximo passo`,
      )
  }, [visible, announce, items.length, say])

  const dismiss = () => {
    setOpen(false)
    say("Sugestões dispensadas")
  }
  const choose: ChooseHandler = (index, event) => {
    if (sending !== null) return undefined
    const text = items[index]
    const result = onSelect?.(text, { edit: event.shiftKey })
    if (event.shiftKey || !isThenable(result)) return undefined
    setSending(index)
    say(`Enviando: ${text}`)
    return Promise.resolve(result).then(
      () => setSending(null),
      () => {
        setSending(null)
        say(`Não deu para enviar: ${text}`)
      },
    )
  }

  return (
    <>
      {region}
      {visible && (
        <SuggestionRow
          items={items}
          sending={sending}
          onChoose={choose}
          onDismiss={dismiss}
          {...props}
        />
      )}
    </>
  )
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

function focusableBefore(node: Element) {
  return [...document.querySelectorAll<HTMLElement>(FOCUSABLE)]
    .filter(
      (element) =>
        !node.contains(element) &&
        element.compareDocumentPosition(node) &
          Node.DOCUMENT_POSITION_FOLLOWING &&
        (element.checkVisibility?.() ?? element.getClientRects().length > 0),
    )
    .at(-1)
}

/* A linha pode sair com o foco dentro (Esc, X, um novo turno): o foco não cai no `body`. */
function useKeepFocus(
  row: React.RefObject<HTMLElement | null>,
  finalFocus?: React.RefObject<HTMLElement | null>,
) {
  const target = React.useRef(finalFocus)
  React.useEffect(() => {
    target.current = finalFocus
  })
  React.useLayoutEffect(() => {
    const node = row.current
    return () => {
      if (!node?.contains(document.activeElement)) return
      ;(target.current?.current ?? focusableBefore(node))?.focus()
    }
  }, [row])
}

type SuggestionRowProps = Omit<
  NextStepSuggestionsProps,
  "suggestions" | "streaming" | "onSelect" | "open" | "defaultOpen"
> & {
  items: string[]
  sending: number | null
  onChoose: ChooseHandler
  onDismiss: () => void
}

function SuggestionRow({
  items,
  sending,
  onChoose,
  onDismiss,
  finalFocus,
  className,
  onKeyDown,
  ref,
  ...props
}: SuggestionRowProps) {
  const row = React.useRef<HTMLFieldSetElement>(null)
  const rowRef = useMergedRef(row, ref)
  useKeepFocus(row, finalFocus)
  return (
    <fieldset
      ref={rowRef}
      aria-label="Sugestões de próximo passo"
      data-slot="next-step-suggestions"
      className={cn(
        "mt-2 flex min-w-0 flex-wrap items-center gap-1.5 border-0 px-2",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== "Escape" || event.defaultPrevented) return
        event.preventDefault()
        onDismiss()
      }}
      {...props}
    >
      {items.map((text, index) => {
        const busy = sending === index
        return (
          <Chip
            key={index}
            icon={IconCornerDownRight}
            pending={busy}
            data-suggestion={index}
            data-busy={busy || undefined}
            disabled={sending !== null && !busy}
            focusableWhenDisabled
            pendingAnnouncement=""
            className={enter}
            style={{ "--i": index } as React.CSSProperties}
            onClick={(event) => onChoose(index, event)}
          >
            {text}
          </Chip>
        )
      })}
      <IconAction
        size="xs"
        label="Dispensar sugestões"
        icon={IconX}
        className={cn("ml-0.5", enter)}
        style={{ "--i": items.length } as React.CSSProperties}
        onClick={onDismiss}
      />
    </fieldset>
  )
}

export type { NextStepSuggestionsProps, SuggestionSelect }
export { NextStepSuggestions }
