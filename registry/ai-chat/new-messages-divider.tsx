"use client"

import { cn } from "cn"
import * as React from "react"

import { type DateInput, toDate } from "./chat-format"
import { scrollParent, useMergedRef } from "./chat-hooks"

/* A linha marcada com este atributo é onde a ConversationColumn abre com `initialScroll="anchor"`, a `ANCHOR_OFFSET` px do topo. */
const CONVERSATION_ANCHOR = "data-conversation-anchor"
const ANCHOR_OFFSET = 16

type CutoffItem = {
  id: string
  createdAt: DateInput
  /** Uma mensagem da própria pessoa nunca abre as novas. */
  own?: boolean
}

type CutoffOptions = {
  /** Quando a pessoa viu a conversa pela última vez. Sem ele, nada é novo. */
  lastSeenAt?: DateInput
  /** Há páginas antigas ainda não carregadas acima do primeiro item. */
  hasOlder?: boolean
}

/* O primeiro item de outra pessoa depois da última visita; com o corte em páginas não carregadas, nenhum. */
function findNewMessagesCutoff(
  items: readonly CutoffItem[],
  { lastSeenAt, hasOlder = false }: CutoffOptions,
) {
  if (lastSeenAt === undefined) return null
  const seen = toDate(lastSeenAt).getTime()
  const index = items.findIndex(
    (item) => !item.own && toDate(item.createdAt).getTime() > seen,
  )
  if (index === -1 || (index === 0 && hasOlder)) return null
  return items[index].id
}

type UseCutoffOptions = CutoffOptions & {
  /** A visita: trocar de conversa recalcula o corte. */
  conversationId?: string
}

/* O corte vale a visita inteira: mensagens que chegam depois não o movem. */
function useNewMessagesCutoff(
  items: readonly CutoffItem[],
  options: UseCutoffOptions = {},
) {
  const { conversationId } = options
  const [frozen, setFrozen] = React.useState<{
    visit?: string
    id: string | null
  } | null>(null)
  const stale = !frozen || frozen.visit !== conversationId
  if (stale && items.length > 0) {
    const next = {
      visit: conversationId,
      id: findNewMessagesCutoff(items, options),
    }
    setFrozen(next)
    return next.id
  }
  return stale ? null : frozen.id
}

const GESTURES = ["wheel", "touchstart", "pointerdown", "keydown"] as const

/* Põe o divisor a `offset` px do topo e o mantém até a pessoa rolar. Na ConversationColumn
   quem pousa é ela: rolar daqui soltaria o fim. */
function useLandOn(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  offset: number,
) {
  React.useLayoutEffect(() => {
    const node = ref.current
    const scroller = node && enabled ? scrollParent(node) : null
    if (!node || !scroller) return
    if (scroller.matches("[data-slot=conversation-viewport]")) return
    const land = () => {
      scroller.scrollTop +=
        node.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top -
        offset
    }
    land()
    const resize = new ResizeObserver(land)
    const watch = () => {
      for (const child of scroller.children) resize.observe(child)
    }
    const swaps = new MutationObserver(() => {
      watch()
      land()
    })
    watch()
    swaps.observe(scroller, { childList: true })
    const release = () => {
      resize.disconnect()
      swaps.disconnect()
      for (const type of GESTURES) scroller.removeEventListener(type, release)
    }
    for (const type of GESTURES) scroller.addEventListener(type, release)
    return release
  }, [ref, enabled, offset])
}

type NewMessagesDividerProps = Omit<
  React.ComponentProps<"div">,
  "children" | "role"
> & {
  label?: string
  /** O nome que o leitor de tela ouve. */
  announcement?: string
  /** A conversa abre parada aqui: o divisor fica 16px abaixo do topo da rolagem. */
  anchor?: boolean
  anchorOffset?: number
}

function NewMessagesDivider({
  label = "Novas",
  announcement = "Mensagens novas",
  anchor = false,
  anchorOffset = ANCHOR_OFFSET,
  className,
  ref,
  ...props
}: NewMessagesDividerProps) {
  const ownRef = React.useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(ownRef, ref)
  useLandOn(ownRef, anchor, anchorOffset)
  return (
    // biome-ignore lint/a11y/useSemanticElements: o <hr> não aceita filhos, e o divisor tem rótulo e linha.
    <div
      ref={mergedRef}
      role="separator"
      aria-label={announcement}
      data-slot="new-messages-divider"
      {...{ [CONVERSATION_ANCHOR]: anchor || undefined }}
      className={cn("flex items-center gap-2 px-2 py-1", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className="text-[0.6875rem] leading-4 font-medium tracking-[0.06em] text-status-info-text uppercase"
      >
        {label}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-status-info/50" />
    </div>
  )
}

export type {
  CutoffItem,
  CutoffOptions,
  NewMessagesDividerProps,
  UseCutoffOptions,
}
export {
  ANCHOR_OFFSET,
  CONVERSATION_ANCHOR,
  findNewMessagesCutoff,
  NewMessagesDivider,
  useNewMessagesCutoff,
}
