"use client"

import * as React from "react"

import { prefersReducedMotion } from "./chat-hooks"
import { ANCHOR_OFFSET, CONVERSATION_ANCHOR } from "./new-messages-divider"

const PIN_DISTANCE = 4
const SETTLE_MS = 600
const OLDER_MIN = 600
const HOLD_MS = 500

type InitialScroll = "end" | "top" | "anchor" | number

type ScrollPosition = { scrollTop: number; pinned: boolean }

type ScrollToBottomOptions = {
  /** With `false`, it scrolls without moving focus from where it is, such as the composer after sending. */
  focus?: boolean
}

type ScrollOptions = {
  initialScroll: InitialScroll
  hasOlder: boolean
  loadingOlder: boolean
  onLoadOlder?: () => void
  onPinnedChange?: (pinned: boolean) => void
  onScrollSettle?: (position: ScrollPosition) => void
}

type Edge = "top" | "bottom"

type Anchor = { el: Element; offset: number; edge?: Edge }

function distanceToEnd(viewport: HTMLElement) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
}

function hasRows(list: HTMLElement) {
  return Array.from(list.children).some(
    (row) => !row.hasAttribute("data-older"),
  )
}

/* The anchor is the first row that starts inside the view: if something above it grows,
   scrolling makes up for it. Binary search avoids measuring every row. */
function findAnchor(viewport: HTMLElement, list: HTMLElement) {
  const top = viewport.getBoundingClientRect().top
  const rows = list.children
  let low = 0
  let high = rows.length - 1
  let first = rows.length
  while (low <= high) {
    const mid = (low + high) >> 1
    if (rows[mid].getBoundingClientRect().bottom > top) {
      first = mid
      high = mid - 1
    } else low = mid + 1
  }
  for (const row of Array.from(rows).slice(first)) {
    if (row.hasAttribute("data-older")) continue
    for (const el of [row, ...Array.from(row.children)]) {
      const rect = el.getBoundingClientRect()
      if (rect.height > 0 && rect.top - top >= 0)
        return { el, offset: rect.top - top }
    }
  }
  return undefined
}

function edgeOf(el: Element, edge: Edge = "top") {
  const rect = el.getBoundingClientRect()
  return edge === "bottom" ? rect.bottom : rect.top
}

function keepAnchor(viewport: HTMLElement, anchor: Anchor | undefined) {
  if (!anchor?.el.isConnected) return
  const offset =
    edgeOf(anchor.el, anchor.edge) - viewport.getBoundingClientRect().top
  const delta = offset - anchor.offset
  if (Math.abs(delta) > 0.5) viewport.scrollTop += delta
}

/* The row that opens or closes holds still by its top edge; with its top above the view, by the bottom one. */
function rowAnchor(viewport: HTMLElement, list: HTMLElement, target: Element) {
  const row = Array.from(list.children).find((child) => child.contains(target))
  if (!row) return undefined
  const top = viewport.getBoundingClientRect().top
  const edge: Edge = row.getBoundingClientRect().top < top ? "bottom" : "top"
  return { el: row, offset: edgeOf(row, edge) - top, edge }
}

function place(viewport: HTMLElement, list: HTMLElement, at: InitialScroll) {
  if (typeof at === "number") viewport.scrollTop = at
  else if (at === "end") viewport.scrollTop = viewport.scrollHeight
  else if (at === "anchor") {
    const anchor = list.querySelector(`[${CONVERSATION_ANCHOR}]`)
    if (!anchor) viewport.scrollTop = viewport.scrollHeight
    else
      viewport.scrollTop +=
        anchor.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top -
        ANCHOR_OFFSET
  }
}

function countAppended(records: MutationRecord[], anchor?: Element) {
  let added = 0
  for (const record of records)
    for (const node of Array.from(record.addedNodes)) {
      const after =
        !anchor ||
        anchor.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING
      if (
        node instanceof HTMLElement &&
        after &&
        !node.hasAttribute("data-older")
      )
        added++
    }
  return added
}

/* The older page arrives as new rows before the anchor; what grows below or changes height does not count. */
function addedAbove(records: MutationRecord[], anchor?: Element) {
  return records.some((record) =>
    Array.from(record.addedNodes).some(
      (node) =>
        node instanceof HTMLElement &&
        !node.hasAttribute("data-older") &&
        (!anchor ||
          anchor.compareDocumentPosition(node) &
            Node.DOCUMENT_POSITION_PRECEDING),
    ),
  )
}

type ScrollState = {
  pinned: boolean
  auto: boolean
  /** Lock for `onLoadOlder`: released when the page arrives above the anchor or when `loadingOlder` goes back to `false`. */
  older: boolean
  anchor: Anchor | undefined
  /** The row the person opened or closed, which holds the position until `holdUntil`. */
  held: Anchor | undefined
  top: number
  holdUntil: number
  /** The person has made a gesture since the last stop: only that shows the scrollbar and calls `onScrollSettle`. */
  user: boolean
  /** Going back to the end with the button or Alt+End also calls `onScrollSettle` when it stops, without showing the scrollbar. */
  jump: boolean
  /** The first landing already found rows, or the person already moved: the first page does not land again. */
  landed: boolean
}

type WatchHooks = {
  setPinned: (pinned: boolean) => void
  land: () => void
  loadOlder: () => void
  addUnseen: (added: number) => void
  onSettle: (position: ScrollPosition) => void
}

const INTENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const

function capture(viewport: HTMLElement, list: HTMLElement, s: ScrollState) {
  s.anchor = findAnchor(viewport, list)
  s.top = viewport.scrollTop
}

const holding = (s: ScrollState) => performance.now() < s.holdUntil

const anchorOf = (s: ScrollState) => (holding(s) && s.held) || s.anchor

/* `data-scrolling` leaves 600ms after the person's last scroll. Opening a row
   (`aria-expanded`) holds the anchor even when pinned to the end. */
function watch(
  viewport: HTMLElement,
  list: HTMLElement,
  s: ScrollState,
  hooks: WatchHooks,
) {
  let settle = 0
  const onScroll = () => {
    // An event without new movement comes from before a layout change: it compensates before measuring.
    if (!s.pinned && !s.auto && viewport.scrollTop === s.top)
      keepAnchor(viewport, anchorOf(s))
    const atEnd = distanceToEnd(viewport) <= PIN_DISTANCE
    if (atEnd) s.auto = false
    // When pinned, a scroll that did not go up is content growing below: follow the end. Not on the smooth return, or the jump cuts it.
    if (s.pinned && !s.auto && !atEnd && viewport.scrollTop >= s.top)
      viewport.scrollTop = viewport.scrollHeight
    else if (!s.auto) hooks.setPinned(atEnd)
    capture(viewport, list, s)
    if (s.user) viewport.dataset.scrolling = ""
    if (s.user || s.jump) {
      window.clearTimeout(settle)
      settle = window.setTimeout(() => {
        s.user = false
        s.jump = false
        delete viewport.dataset.scrolling
        hooks.onSettle({ scrollTop: viewport.scrollTop, pinned: s.pinned })
      }, SETTLE_MS)
    }
    hooks.loadOlder()
  }
  const onResize = () => {
    if (!s.landed && hasRows(list)) hooks.land()
    else if ((s.pinned || s.auto) && !holding(s))
      viewport.scrollTop = viewport.scrollHeight
    else keepAnchor(viewport, anchorOf(s))
    if (!s.auto) hooks.setPinned(distanceToEnd(viewport) <= PIN_DISTANCE)
    capture(viewport, list, s)
    hooks.loadOlder()
  }
  const onMutate = (records: MutationRecord[]) => {
    if (s.older && addedAbove(records, s.anchor?.el)) {
      s.older = false
      // Compensates right away: a scroll in this frame would measure the top before the ResizeObserver and ask for another page.
      if (!s.pinned && !s.auto) keepAnchor(viewport, anchorOf(s))
    }
    if (s.pinned || s.auto) return
    const added = countAppended(records, s.anchor?.el)
    if (added) hooks.addUnseen(added)
  }
  const onIntent = () => {
    s.auto = false
    s.user = true
    s.landed = true
  }
  const onToggle = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element) || !target.closest("[aria-expanded]"))
      return
    s.holdUntil = performance.now() + HOLD_MS
    s.held = rowAnchor(viewport, list, target)
  }
  viewport.addEventListener("scroll", onScroll, { passive: true })
  list.addEventListener("click", onToggle, true)
  for (const type of INTENTS)
    viewport.addEventListener(type, onIntent, { passive: true })
  const resize = new ResizeObserver(onResize)
  resize.observe(list)
  resize.observe(viewport)
  const mutations = new MutationObserver(onMutate)
  mutations.observe(list, { childList: true })
  return () => {
    window.clearTimeout(settle)
    viewport.removeEventListener("scroll", onScroll)
    list.removeEventListener("click", onToggle, true)
    for (const type of INTENTS) viewport.removeEventListener(type, onIntent)
    resize.disconnect()
    mutations.disconnect()
  }
}

function useLatest<T>(value: T) {
  const ref = React.useRef(value)
  React.useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}

/* Pinned to the end while within 4px of it; scrolling up lets go. `auto` is the animated return
   to the end, which does not let go midway. */
function useConversationScroll(options: ScrollOptions) {
  const latest = useLatest(options)
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const state = React.useRef<ScrollState>({
    pinned: true,
    auto: false,
    older: false,
    anchor: undefined,
    held: undefined,
    top: 0,
    holdUntil: 0,
    user: false,
    jump: false,
    landed: false,
  })
  const [pinned, setPinnedState] = React.useState(true)
  const [unseen, setUnseen] = React.useState(0)

  const setPinned = React.useCallback(
    (next: boolean) => {
      if (state.current.pinned === next) return
      state.current.pinned = next
      setPinnedState(next)
      if (next) setUnseen(0)
      latest.current.onPinnedChange?.(next)
    },
    [latest],
  )

  const land = React.useCallback(() => {
    const viewport = viewportRef.current
    const list = listRef.current
    if (!viewport || !list) return
    place(viewport, list, latest.current.initialScroll)
    const atEnd = distanceToEnd(viewport) <= PIN_DISTANCE
    state.current.pinned = atEnd
    state.current.landed = hasRows(list)
    capture(viewport, list, state.current)
    setPinnedState(atEnd)
  }, [latest])

  const loadOlder = React.useCallback(() => {
    const viewport = viewportRef.current
    const { hasOlder, loadingOlder, onLoadOlder } = latest.current
    if (!viewport || !hasOlder || loadingOlder || state.current.older) return
    if (viewport.scrollTop >= Math.max(OLDER_MIN, viewport.clientHeight * 3))
      return
    state.current.older = true
    onLoadOlder?.()
  }, [latest])

  React.useLayoutEffect(land, [land])

  React.useEffect(() => {
    const viewport = viewportRef.current
    const list = listRef.current
    if (!viewport || !list) return
    return watch(viewport, list, state.current, {
      setPinned,
      land,
      loadOlder,
      addUnseen: (added) => setUnseen((count) => count + added),
      onSettle: (position) => latest.current.onScrollSettle?.(position),
    })
  }, [latest, setPinned, land, loadOlder])

  React.useEffect(() => {
    const viewport = viewportRef.current
    const s = state.current
    if (!options.loadingOlder) s.older = false
    // The older page arrives before the ResizeObserver: it compensates the scroll before measuring the distance to the top.
    if (viewport && !s.pinned && !s.auto) keepAnchor(viewport, anchorOf(s))
    loadOlder()
  }, [options.loadingOlder, options.hasOlder, loadOlder])

  const scrollToBottom = React.useCallback(
    ({ focus = true }: ScrollToBottomOptions = {}) => {
      const viewport = viewportRef.current
      if (!viewport) return
      state.current.auto = distanceToEnd(viewport) > PIN_DISTANCE
      state.current.jump = state.current.auto
      setPinned(true)
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: prefersReducedMotion(viewport) ? "auto" : "smooth",
      })
      if (focus) viewport.focus({ preventScroll: true })
    },
    [setPinned],
  )

  /* End in the focused log does the same as the button: goes back to the end and pins it again. */
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const plain = !(
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
    if (event.key !== "End" || !plain || event.target !== event.currentTarget)
      return
    event.preventDefault()
    scrollToBottom()
  }

  return { viewportRef, listRef, pinned, unseen, scrollToBottom, onKeyDown }
}

export type { InitialScroll, ScrollPosition, ScrollToBottomOptions }
export { useConversationScroll }
