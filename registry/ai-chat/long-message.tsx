"use client"

import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { scrollParent, useControllableState, useMergedRef } from "./chat-hooks"

const sizeWatchers = new Map<Element, () => void>()
let sizeObserver: ResizeObserver | undefined

/* A single ResizeObserver for every long message in the conversation. */
function watchSize(target: Element, onResize: () => void) {
  sizeObserver ??= new ResizeObserver((changes) => {
    for (const change of changes) sizeWatchers.get(change.target)?.()
  })
  sizeWatchers.set(target, onResize)
  sizeObserver.observe(target)
  return () => {
    sizeWatchers.delete(target)
    sizeObserver?.unobserve(target)
  }
}

/* Compares with the height of the lines, not the box: when open, it still knows it needs the button. */
function useTooTall(body: HTMLElement | null, lines: number) {
  const [tooTall, setTooTall] = React.useState(false)
  React.useEffect(() => {
    if (!body) return
    const check = () => {
      const style = getComputedStyle(body)
      const lineHeight =
        Number.parseFloat(style.lineHeight) ||
        Number.parseFloat(style.fontSize) * 1.2
      setTooTall(body.scrollHeight > lines * lineHeight + 1)
    }
    check()
    return watchSize(body, check)
  }, [body, lines])
  return tooTall
}

function scrollerOf(node: HTMLElement) {
  for (let parent = scrollParent(node); parent; parent = scrollParent(parent))
    if (parent.scrollHeight > parent.clientHeight) return parent
  return document.scrollingElement ?? document.documentElement
}

/* Folding a message whose top is already off screen keeps its end in place. */
function useKeepBottom(row: HTMLElement | null, expanded: boolean) {
  const anchor = React.useRef<{ scroller: Element; bottom: number } | null>(
    null,
  )
  React.useLayoutEffect(() => {
    const kept = anchor.current
    anchor.current = null
    if (!kept || !row || expanded) return
    kept.scroller.scrollTop += row.getBoundingClientRect().bottom - kept.bottom
  }, [row, expanded])
  return () => {
    if (!row) return
    const scroller = scrollerOf(row)
    const top =
      scroller === document.scrollingElement
        ? 0
        : scroller.getBoundingClientRect().top
    const box = row.getBoundingClientRect()
    if (box.top < top) anchor.current = { scroller, bottom: box.bottom }
  }
}

const FADE = 40

/* When folded, focus on a hidden link opens the message: the clamp doesn't scroll under the fade. */
function useOpenOnFocus(
  body: HTMLElement | null,
  collapsed: boolean,
  expand: () => void,
) {
  const reveal = React.useRef<Element | null>(null)
  React.useEffect(() => {
    if (!body || !collapsed) return
    const onFocusIn = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return
      body.scrollTop = 0
      const bottom = body.getBoundingClientRect().bottom - FADE
      if (event.target.getBoundingClientRect().bottom <= bottom) return
      reveal.current = event.target
      expand()
    }
    body.addEventListener("focusin", onFocusIn)
    return () => body.removeEventListener("focusin", onFocusIn)
  }, [body, collapsed, expand])
  React.useLayoutEffect(() => {
    if (collapsed) return
    reveal.current?.scrollIntoView({ block: "nearest" })
    reveal.current = null
  }, [collapsed])
}

/* Cuts by character (doesn't split an emoji) and goes back to the last space. */
function previewOf(text: string, length: number) {
  const characters = Array.from(text)
  if (characters.length <= length) return text
  const head = characters.slice(0, length).join("")
  const space = head.search(/\s\S*$/)
  return `${space > 0 ? head.slice(0, space) : head}…`
}

type LongMessageProps = Omit<React.ComponentProps<"div">, "children"> & {
  children: React.ReactNode
  /** The side of the button: `end` on the person's message, `start` on the agent's. */
  side?: "start" | "end"
  /** How many lines show when folded, at the inherited line height (`lh`): `leading` comes in `bodyClassName`. */
  lines?: number
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** The box around the text, such as the bubble; the button stays outside it. */
  bodyClassName?: string
  /** A text longer than this, when folded, shows only its start. */
  previewLength?: number
}

const fade =
  "[mask-image:linear-gradient(to_bottom,var(--foreground)_calc(100%-40px),transparent)]"

/* Folded, the text stays whole in the accessibility tree: only the screen cuts it. Above `previewLength`, only the preview stays. */
function LongMessage({
  children,
  side = "start",
  lines = 15,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  bodyClassName,
  previewLength = 4000,
  className,
  ref,
  ...props
}: LongMessageProps) {
  const id = React.useId()
  const [row, setRow] = React.useState<HTMLDivElement | null>(null)
  const rowRef = useMergedRef(setRow, ref)
  const [body, setBody] = React.useState<HTMLDivElement | null>(null)
  const [open, setOpen] = useControllableState({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  })
  const tooTall = useTooTall(body, lines)
  const holdBottom = useKeepBottom(row, open)
  const collapsed = tooTall && !open
  const toggle = () => {
    if (open) holdBottom()
    setOpen(!open)
  }
  const expand = React.useCallback(() => setOpen(true), [setOpen])
  useOpenOnFocus(body, collapsed, expand)
  const cut =
    typeof children === "string" && children.length > previewLength
      ? previewOf(children, previewLength)
      : children
  /* The cut preview may fit the lines: the button depends on the cut too, or the rest would be unreachable. */
  const toggles = tooTall || cut !== children
  return (
    <div
      ref={rowRef}
      data-slot="long-message"
      data-expanded={open || undefined}
      className={cn(
        "flex min-w-0 flex-col",
        side === "end" ? "items-end" : "items-start",
        className,
      )}
      {...props}
    >
      <div className={cn("max-w-full min-w-0 self-stretch", bodyClassName)}>
        <div
          ref={setBody}
          id={id}
          data-collapsed={collapsed || undefined}
          style={open ? undefined : { maxHeight: `${lines}lh` }}
          className={cn("overflow-hidden", collapsed && fade)}
        >
          {open ? children : cut}
        </div>
      </div>
      {toggles && (
        <Button
          variant="ghost"
          size="xs"
          aria-expanded={open}
          aria-controls={id}
          className="mt-1 px-1.5 text-muted-foreground hover:text-foreground"
          onClick={toggle}
        >
          {open ? "Show less" : "Show more"}
        </Button>
      )}
    </div>
  )
}

export type { LongMessageProps }
export { LongMessage }
