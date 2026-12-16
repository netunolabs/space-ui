"use client"

import { cn } from "cn"
import * as React from "react"

import { type DateInput, toDate } from "./chat-format"
import { scrollParent, useMergedRef } from "./chat-hooks"

/* The row marked with this attribute is where ConversationColumn opens with `initialScroll="anchor"`, `ANCHOR_OFFSET` px from the top. */
const CONVERSATION_ANCHOR = "data-conversation-anchor"
const ANCHOR_OFFSET = 16

type CutoffItem = {
  id: string
  createdAt: DateInput
  /** A message from the person never starts the new ones. */
  own?: boolean
}

type CutoffOptions = {
  /** When the person last saw the conversation. Without it, nothing is new. */
  lastSeenAt?: DateInput
  /** There are older pages not loaded yet above the first item. */
  hasOlder?: boolean
}

/* The first item from someone else after the last visit; with the cut in pages not loaded, none. */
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
  /** The visit: switching conversations recalculates the cut. */
  conversationId?: string
}

/* The cut holds for the whole visit: messages that arrive later do not move it. */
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

/* Puts the divider `offset` px from the top and keeps it until the person scrolls.
   In ConversationColumn the column lands it: scrolling here would free the end. */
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
  /** The name the screen reader hears. */
  announcement?: string
  /** The conversation opens resting here: the divider sits 16px below the top of the scroll area. */
  anchor?: boolean
  anchorOffset?: number
}

function NewMessagesDivider({
  label = "New",
  announcement = "New messages",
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
    // biome-ignore lint/a11y/useSemanticElements: <hr> takes no children, and the divider has a label and a line.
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
