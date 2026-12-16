"use client"

import { cn } from "cn"
import * as React from "react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { toast } from "@/components/ui/toast"

import {
  prefersReducedMotion,
  scrollParent,
  useControllableState,
} from "./chat-hooks"

type OutlineItem = {
  /** The id of the request's message, which the jump lands on. */
  id: string
  request: string
  replyId?: string
  reply?: string
}

type OutlineTab = "requests" | "replies"

const TABS: [OutlineTab, string][] = [
  ["requests", "Your requests"],
  ["replies", "Replies"],
]

const rounded = new WeakSet<Element>()

const LANDING_GAP = 16

/* The highlight touches another component's message: it restarts on each jump and removes only what it added. */
function flash(element: HTMLElement) {
  if (!element.classList.contains("rounded-lg")) {
    element.classList.add("rounded-lg")
    rounded.add(element)
  }
  element.classList.remove("animate-flash")
  element.getBoundingClientRect()
  element.classList.add("animate-flash")
  const end = (event: AnimationEvent) => {
    if (event.target !== element) return
    element.removeEventListener("animationend", end)
    element.classList.remove("animate-flash")
    if (rounded.delete(element)) element.classList.remove("rounded-lg")
  }
  element.addEventListener("animationend", end)
}

/* Focuses directly: the popover's finalFocus only acts with focus inside it, and a click that doesn't focus would leave the message unfocused. */
function land(element: HTMLElement) {
  if (!element.hasAttribute("tabindex")) {
    element.tabIndex = -1
    element.style.outline = "none"
    const restore = () => {
      element.removeAttribute("tabindex")
      element.style.removeProperty("outline")
    }
    element.addEventListener("blur", restore, { once: true })
  }
  const reduced = prefersReducedMotion(element)
  const margin = element.style.scrollMarginTop
  element.style.scrollMarginTop = `${LANDING_GAP}px`
  element.scrollIntoView({
    block: "start",
    behavior: reduced ? "auto" : "smooth",
  })
  element.style.scrollMarginTop = margin
  element.focus({ preventScroll: true })
  if (!reduced) flash(element)
}

function useParentWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    const parent = ref.current?.parentElement
    if (!parent) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry?.contentRect.width ?? 0),
    )
    observer.observe(parent)
    return () => observer.disconnect()
  }, [ref])
  return width
}

type Finder = (id: string) => HTMLElement | null

type Target = { id: string; element: HTMLElement }

type Watch = {
  observer: IntersectionObserver
  first: () => string | undefined
  /** The area that scrolls the conversation; `null` when it is the page. */
  root: HTMLElement | null
  /** Where a gesture releases the picked item: the scroll area or, with the page, the block of messages. */
  area: Element
}

function commonParent(elements: Element[]): Element {
  let parent = elements[0].parentElement
  while (parent && !elements.every((element) => parent?.contains(element)))
    parent = parent.parentElement
  return parent ?? document.documentElement
}

/* The request in view is the first, in conversation order, visible in the scroll area.
   What is left of the previous one in the 16 px top gap doesn't count. */
function watchVisible(targets: Target[], onChange: () => void): Watch {
  const seen = new Set<Element>()
  const root = scrollParent(targets[0].element)
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) seen.add(entry.target)
        else seen.delete(entry.target)
      }
      onChange()
    },
    { root, rootMargin: `-${LANDING_GAP * 1.5}px 0px 0px 0px` },
  )
  for (const { element } of targets) observer.observe(element)
  const first = () => targets.find(({ element }) => seen.has(element))?.id
  const area = root ?? commonParent(targets.map(({ element }) => element))
  return { observer, first, root, area }
}

/* The same gestures that release the conversation column (conversation-column.scroll). */
const GESTURES = ["wheel", "touchstart", "keydown", "pointerdown"] as const

type Follow = {
  watch?: Watch
  /** After a jump, the current item stays on the picked one until the person makes a gesture in the conversation area. */
  held: boolean
  /** There was a gesture: the next scroll checks the request in view, even without crossing an edge. */
  pending: boolean
}

/* Messages can mount after the outline or change nodes: DOM changes check the targets once per frame and observe again if they changed. */
function useVisibleRequest(
  items: OutlineItem[],
  find: Finder,
  enabled: boolean,
  onVisible: (id: string) => void,
) {
  const latest = React.useRef({ find, onVisible })
  latest.current = { find, onVisible }
  const follow = React.useRef<Follow>({ held: false, pending: false })
  const report = React.useCallback(() => {
    const state = follow.current
    const first = state.watch?.first()
    if (state.held || !first) return
    latest.current.onVisible(first)
  }, [])
  const key = items.map((item) => item.id).join("\n")
  React.useEffect(() => {
    if (!enabled || !key) return
    const ids = key.split("\n")
    const resolve = () => ids.map((id) => latest.current.find(id))
    const state = follow.current
    let elements = resolve()
    let frame = 0
    const watch = () => {
      state.watch?.observer.disconnect()
      const targets = ids.flatMap((id, index) => {
        const element = elements[index]
        return element ? [{ id, element }] : []
      })
      state.watch = targets.length ? watchVisible(targets, report) : undefined
    }
    const recheck = () => {
      frame = 0
      const next = resolve()
      if (next.every((element, index) => element === elements[index])) return
      elements = next
      watch()
    }
    const mounts = new MutationObserver(() => {
      frame ||= requestAnimationFrame(recheck)
    })
    watch()
    mounts.observe(document.body, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(frame)
      mounts.disconnect()
      state.watch?.observer.disconnect()
      state.watch = undefined
    }
  }, [key, enabled, report])
  React.useEffect(() => {
    if (!enabled) return
    const state = follow.current
    /* When the page scrolls, a key with focus on the body and the wheel over the margin also scroll the conversation. */
    const inArea = (target: EventTarget | null) => {
      const watch = state.watch
      if (!watch || !(target instanceof Node)) return false
      if (
        !watch.root &&
        (target === document ||
          target === document.documentElement ||
          target === document.body)
      )
        return true
      return watch.area.contains(target)
    }
    const release = (event: Event) => {
      if (!state.held || !inArea(event.target)) return
      state.held = false
      state.pending = true
    }
    const settle = (event: Event) => {
      if (!state.pending) return
      if (event.target !== (state.watch?.root ?? document)) return
      state.pending = false
      report()
    }
    const options = { capture: true, passive: true }
    for (const type of GESTURES)
      document.addEventListener(type, release, options)
    document.addEventListener("scroll", settle, options)
    return () => {
      for (const type of GESTURES)
        document.removeEventListener(type, release, options)
      document.removeEventListener("scroll", settle, options)
    }
  }, [enabled, report])
  return React.useCallback(() => {
    follow.current.held = true
    follow.current.pending = false
  }, [])
}

function moveFocus(event: React.KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (!step) return
  const buttons = Array.from(event.currentTarget.querySelectorAll("button"))
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (index < 0) return
  event.preventDefault()
  buttons[(index + step + buttons.length) % buttons.length]?.focus()
}

const CONTROL =
  "rounded-lg outline-none hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring"

type OutlineListProps = {
  items: OutlineItem[]
  current?: string
  defaultTab: OutlineTab
  onPick: (itemId: string, target: string) => void
}

function OutlineList({ items, current, defaultTab, onPick }: OutlineListProps) {
  const [tab, setTab] = React.useState(defaultTab)
  const entries =
    tab === "requests"
      ? items.map((item) => ({ item, text: item.request, target: item.id }))
      : items.flatMap((item) =>
          item.reply
            ? [{ item, text: item.reply, target: item.replyId ?? item.id }]
            : [],
        )
  return (
    <>
      <div className="flex gap-0.5 pb-1">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              CONTROL,
              "h-7 px-2 text-xs font-medium text-muted-foreground aria-pressed:bg-state-active aria-pressed:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <ol
        aria-label={tab === "requests" ? "Your requests" : "Replies"}
        className="grid"
        onKeyDown={moveFocus}
      >
        {entries.map(({ item, text, target }) => (
          <li key={item.id}>
            <button
              type="button"
              aria-current={item.id === current || undefined}
              onClick={() => onPick(item.id, target)}
              className={cn(
                CONTROL,
                "block w-full px-2 py-1.5 text-left text-[0.8125rem] leading-[18px] aria-[current=true]:bg-state-active",
              )}
            >
              <span className="line-clamp-2">{text}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

function Ticks({ items, current }: { items: OutlineItem[]; current?: string }) {
  return items.map((item) => (
    <span
      key={item.id}
      data-current={item.id === current || undefined}
      className={cn(
        "block h-[3px] rounded-full transition-[width,background-color] duration-150 reduced-motion:transition-none",
        item.id === current
          ? "w-5 bg-foreground/35"
          : "w-3 bg-foreground/8 group-hover/rail:bg-foreground/16 group-aria-expanded/rail:bg-foreground/16",
      )}
    />
  ))
}

type ConversationOutlineProps = {
  items: OutlineItem[]
  /** The marked request; uncontrolled, it follows the one in view. */
  currentId?: string
  defaultCurrentId?: string
  onCurrentChange?: (id: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  defaultTab?: OutlineTab
  /** Below this, the rail disappears. */
  minItems?: number
  /** The minimum width of the conversation area, in px. */
  minWidth?: number
  /** Finds the message in the conversation; without it, by id in the document. */
  getMessage?: Finder
  onNavigate?: (id: string) => void
  /** Without it, a notice says the message was not found. */
  onMissing?: (id: string) => void
  className?: string
}

const findById: Finder = (id) => document.getElementById(id)

/* Sits in the right corner of the scroll area, which needs to be `relative`. */
function ConversationOutline({
  items,
  currentId,
  defaultCurrentId,
  onCurrentChange,
  open,
  defaultOpen = false,
  onOpenChange,
  defaultTab = "requests",
  minItems = 3,
  minWidth = 896,
  getMessage = findById,
  onNavigate,
  onMissing,
  className,
}: ConversationOutlineProps) {
  const probe = React.useRef<HTMLSpanElement>(null)
  const rail = React.useRef<HTMLButtonElement>(null)
  const landing = React.useRef<HTMLElement | null>(null)
  const width = useParentWidth(probe)
  const [current, setCurrent] = useControllableState<string | undefined>({
    value: currentId,
    defaultValue: defaultCurrentId ?? items[0]?.id,
    onChange: (id) => id !== undefined && onCurrentChange?.(id),
  })
  const [shown, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const visible = width >= minWidth && items.length >= minItems
  const hold = useVisibleRequest(items, getMessage, visible, setCurrent)
  const go = (itemId: string, target: string) => {
    const element = getMessage(target)
    landing.current = element
    setOpen(false)
    if (!element) {
      if (onMissing) onMissing(target)
      else toast.info("Message not found")
      return
    }
    hold()
    setCurrent(itemId)
    land(element)
    onNavigate?.(target)
  }
  return (
    <>
      <span ref={probe} hidden />
      {visible && (
        <Popover
          open={shown}
          onOpenChange={(next) => {
            if (next) landing.current = null
            setOpen(next)
          }}
          openOnHover
          delay={150}
          closeDelay={150}
        >
          <PopoverTrigger
            ref={rail}
            aria-label="Conversation outline"
            render={<button type="button" data-slot="conversation-outline" />}
            className={cn(
              "group/rail absolute top-3 right-0 z-10 flex w-8 flex-col items-center gap-2 rounded-lg py-3 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
              className,
            )}
          >
            <Ticks items={items} current={current} />
          </PopoverTrigger>
          <PopoverContent
            side="left"
            align="start"
            sideOffset={4}
            aria-label="Conversation outline"
            finalFocus={() => landing.current ?? rail.current}
            className="w-72 gap-0 border-0 p-1 font-normal shadow-popover"
          >
            <OutlineList
              items={items}
              current={current}
              defaultTab={defaultTab}
              onPick={go}
            />
          </PopoverContent>
        </Popover>
      )}
    </>
  )
}

export type { ConversationOutlineProps, OutlineItem, OutlineTab }
export { ConversationOutline }
