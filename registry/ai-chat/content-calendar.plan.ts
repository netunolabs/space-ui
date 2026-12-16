"use client"

import * as React from "react"

import { useAnnouncer } from "./announcer"
import { formatWeekdayDay } from "./chat-format"
import { useSyncedState } from "./chat-hooks"
import {
  addDays,
  type CalendarPost,
  type CalendarSlotProps,
  padTime,
  shiftTime,
  statusOf,
} from "./content-calendar.parts"

type PlanOptions = {
  posts: CalendarPost[]
  days: string[]
  open: string | null
  setOpen: (id: string | null) => void
  onMove?: (post: CalendarPost, to: { date: string; time: string }) => void
  onRemove?: (post: CalendarPost) => void
}

type Drag = { id: string; over: string | null }

type Override = { date: string; time: string } | "removed"

const NONE: Record<string, Override> = {}

const MOVES: Record<string, { days: number; minutes: number }> = {
  ArrowRight: { days: 1, minutes: 0 },
  ArrowLeft: { days: -1, minutes: 0 },
  ArrowDown: { days: 0, minutes: 30 },
  ArrowUp: { days: 0, minutes: -30 },
}

function useNarrow(ref: React.RefObject<HTMLElement | null>) {
  const [narrow, setNarrow] = React.useState(false)
  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => setNarrow(node.getBoundingClientRect().width < 640)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return narrow
}

function useDrag(
  posts: CalendarPost[],
  move: (post: CalendarPost, date: string) => void,
) {
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const dragged = drag ? posts.find((post) => post.id === drag.id) : undefined
  const target =
    drag?.over && dragged && drag.over !== dragged.date ? drag.over : null

  const dragProps = (post: CalendarPost) => ({
    onDragStart: (event: React.DragEvent) => {
      event.dataTransfer.setData("text/plain", post.id)
      event.dataTransfer.effectAllowed = "move"
      setDrag({ id: post.id, over: null })
    },
    onDragEnd: () => setDrag(null),
  })

  const dropHandlers = (date: string) => ({
    onDragOver: (event: React.DragEvent) => {
      if (!drag) return
      event.preventDefault()
      event.dataTransfer.dropEffect = "move"
      if (drag.over !== date) setDrag({ ...drag, over: date })
    },
    onDragLeave: (event: React.DragEvent) => {
      const inside = event.currentTarget.contains(
        event.relatedTarget as Node | null,
      )
      if (drag?.over === date && !inside) setDrag({ ...drag, over: null })
    },
    onDrop: (event: React.DragEvent) => {
      if (!drag) return
      event.preventDefault()
      if (dragged) move(dragged, date)
      setDrag(null)
    },
  })

  return { drag, dragged, target, dragProps, dropHandlers }
}

/* Moves and removals apply at once, over the props; the changes drop when the day or time of any post changes in the props. */
function useOverrides(source: CalendarPost[]) {
  const [overrides, setOverrides] = useSyncedState(NONE, {
    key: source.map((post) => `${post.id} ${post.date} ${post.time}`).join("|"),
  })
  const posts = source.flatMap((post) => {
    const change = overrides[post.id]
    if (change === "removed") return []
    const time = padTime(post.time)
    const base = time === post.time ? post : { ...post, time }
    return change ? [{ ...base, ...change }] : [base]
  })
  const override = (id: string, change: Override) =>
    setOverrides((current) => ({ ...current, [id]: change }))
  return [posts, override] as const
}

function usePlan({
  posts: source,
  days,
  open,
  setOpen,
  onMove,
  onRemove,
}: PlanOptions) {
  const [posts, override] = useOverrides(source)
  const { announce, region } = useAnnouncer()
  const refs = React.useRef(new Map<string, HTMLElement>())
  const focusId = React.useRef<string | null>(null)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const detailId = React.useId()
  const hintId = React.useId()

  React.useEffect(() => {
    if (!focusId.current) return
    refs.current.get(focusId.current)?.focus()
    focusId.current = null
  })

  const move = (post: CalendarPost, date: string, time = post.time) => {
    if (date === post.date && time === post.time) return
    const to = { date, time }
    override(post.id, to)
    announce(`Moved to ${formatWeekdayDay(date, "long")}, ${time}`)
    onMove?.(post, to)
  }
  const drag = useDrag(posts, move)

  const remove = (post: CalendarPost) => {
    override(post.id, "removed")
    setOpen(null)
    announce(`${post.title} left the plan`)
    titleRef.current?.focus()
    onRemove?.(post)
  }

  const register = (id: string) => (node: HTMLElement | null) => {
    if (node) refs.current.set(id, node)
    else refs.current.delete(id)
  }

  const closeOnEscape = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return
    event.preventDefault()
    refs.current.get(open)?.focus()
    setOpen(null)
  }

  const itemProps = (post: CalendarPost) => ({
    post,
    open: open === post.id,
    detailId,
    ref: register(post.id),
    onClick: () => setOpen(open === post.id ? null : post.id),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (open === post.id) closeOnEscape(event)
    },
  })

  const slotProps = (post: CalendarPost): CalendarSlotProps => {
    const movable = statusOf(post) === "proposed"
    const item = itemProps(post)
    return {
      ...item,
      ...drag.dragProps(post),
      dragging: drag.drag?.id === post.id,
      "aria-describedby": movable ? hintId : undefined,
      onKeyDown: (event) => {
        item.onKeyDown(event)
        const step = MOVES[event.key]
        if (!step || !movable) return
        const date = addDays(post.date, step.days)
        const time = shiftTime(post.time, step.minutes)
        if (!days.includes(date) || !time) return
        event.preventDefault()
        focusId.current = post.id
        move(post, date, time)
      },
    }
  }

  return {
    ...drag,
    posts,
    announcer: region,
    titleRef,
    detailId,
    hintId,
    openPost: posts.find(
      (post) => post.id === open && statusOf(post) !== "existing",
    ),
    byDay: (date: string) =>
      posts
        .filter((post) => post.date === date)
        .sort((a, b) => a.time.localeCompare(b.time)),
    itemProps,
    slotProps,
    remove,
    closeOnEscape,
  }
}

type Plan = ReturnType<typeof usePlan>

export type { Plan }
export { useNarrow, usePlan }
