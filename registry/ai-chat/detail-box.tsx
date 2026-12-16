"use client"

import { IconRefresh } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Skeleton } from "./activity-motion"
import { useDelayed } from "./chat-hooks"
import { WorkRowNested } from "./work-row"
import { useKeepFocus } from "./work-row.helpers"

type DetailBoxSize = "summary" | "detail" | "reasoning" | "delegation"

const caps: Record<DetailBoxSize, string> = {
  summary: "max-h-60",
  detail: "max-h-72",
  reasoning: "max-h-80",
  delegation: "max-h-160",
}

type Edges = { scrolls: boolean; above: boolean; below: boolean }

const flat: Edges = { scrolls: false, above: false, below: false }

const sameEdges = (a: Edges, b: Edges) =>
  a.scrolls === b.scrolls && a.above === b.above && a.below === b.below

/* Follows the end while the person is within 4px of it; once they scroll up, it stops following. */
function useScrollEdges(follow: boolean) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const [edges, setEdges] = React.useState(flat)
  const followed = React.useRef(follow)
  const wasPinned = React.useRef(true)
  React.useEffect(() => {
    if (!box) return
    /* What arrives in the same render in which `follow` turns off is still followed for someone who was at the end. */
    const catchUp = !follow && followed.current && wasPinned.current
    followed.current = follow
    let pinned = true
    let height = 0
    const read = () => {
      const room = box.scrollHeight - box.clientHeight
      const top = box.scrollTop
      const next = {
        scrolls: room > 1,
        above: room > 1 && top > 1,
        below: room > 1 && top < room - 1,
      }
      setEdges((prev) => (sameEdges(prev, next) ? prev : next))
      return room - top <= 4
    }
    /* A scroll that arrives after the content grows, before the ResizeObserver, doesn't release the end. */
    const scrolled = () => {
      const near = read()
      if (box.scrollHeight === height) pinned = near
    }
    const grow = () => {
      if (follow && pinned) box.scrollTop = box.scrollHeight
      height = box.scrollHeight
      pinned = read()
    }
    const sizes = new ResizeObserver(grow)
    sizes.observe(box)
    const content = box.firstElementChild
    if (content) sizes.observe(content)
    box.addEventListener("scroll", scrolled, { passive: true })
    if (catchUp) box.scrollTop = box.scrollHeight
    grow()
    return () => {
      wasPinned.current = pinned
      sizes.disconnect()
      box.removeEventListener("scroll", scrolled)
    }
  }, [box, follow])
  return [setBox, edges] as const
}

type FadeSide = "top" | "bottom" | "end"

const fadeSides: Record<FadeSide, string> = {
  top: "inset-x-0 top-0 h-6 bg-linear-to-b",
  bottom: "inset-x-0 bottom-0 h-6 bg-linear-to-t",
  end: "inset-y-0 right-0 w-6 bg-linear-to-l",
}

/* The fade on the side that overflows, over the --background of the conversation and the card. The parent must be `relative`. */
function DetailFade({ side, shown }: { side: FadeSide; shown: boolean }) {
  return (
    <div
      aria-hidden="true"
      data-slot="detail-box-fade"
      data-side={side}
      data-shown={shown || undefined}
      className={cn(
        "pointer-events-none absolute z-10 from-background to-transparent opacity-0 transition-opacity duration-150 data-shown:opacity-100 reduced-motion:transition-none",
        fadeSides[side],
      )}
    />
  )
}

type DetailBoxScrollProps = {
  size: DetailBoxSize
  follow: boolean
  nested: boolean
  flatOnly: boolean
  label: string
  children: React.ReactNode
}

/* Becomes a focusable region only when it scrolls, like the prose table: the keyboard can scroll it. */
function DetailBoxScroll({
  size,
  follow,
  nested,
  flatOnly,
  label,
  children,
}: DetailBoxScrollProps) {
  const [ref, edges] = useScrollEdges(follow)
  const region = edges.scrolls
    ? { role: "region", "aria-label": label, tabIndex: 0 }
    : {}
  const body = (
    <>
      <div
        ref={ref}
        data-slot="detail-box-scroll"
        className={cn(
          "overflow-x-hidden overflow-y-auto rounded-lg outline-none [scrollbar-width:thin] focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
          caps[size],
          flatOnly &&
            "has-[[data-slot=work-row-header][aria-expanded]]:max-h-none",
        )}
        {...region}
      >
        <div>{children}</div>
      </div>
      <DetailFade side="top" shown={edges.above} />
      <DetailFade side="bottom" shown={edges.below} />
    </>
  )
  if (nested) return <WorkRowNested className="isolate">{body}</WorkRowNested>
  return <div className="relative isolate min-w-0">{body}</div>
}

type DetailSkeletonProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The name for the screen reader; "Loading" by default. */
  label?: string
  /** Wait before appearing, so a fast load doesn't flash. */
  delay?: number
}

/* Takes its place from the start but only appears after the delay: a fast load doesn't flash. */
function DetailSkeleton({
  label,
  delay = 150,
  className,
  ...props
}: DetailSkeletonProps) {
  const visible = useDelayed(true, delay)
  return (
    <div
      role="status"
      aria-label={label ?? "Loading"}
      data-slot="detail-box-skeleton"
      data-visible={visible || undefined}
      className={cn(
        "grid gap-1.5 rounded-lg border border-border p-3 opacity-0 data-visible:animate-fade data-visible:opacity-100 data-visible:[animation-duration:200ms] data-visible:reduced-motion:animate-none",
        className,
      )}
      {...props}
    >
      <Skeleton className="h-3" />
      <Skeleton className="h-3 w-[93%]" />
      <Skeleton className="h-3 w-[87%]" />
    </div>
  )
}

type DetailErrorProps = {
  message?: React.ReactNode
  retryLabel?: string
  onRetry?: () => void
  /** The try again button, for whoever handles focus when it disappears. */
  retryRef?: React.Ref<HTMLButtonElement>
}

/* The message is an alert and describes the button: whoever reaches it with Tab hears why to try again. */
function DetailError({
  message = "The details couldn't load.",
  retryLabel = "Try again",
  onRetry,
  retryRef,
}: DetailErrorProps) {
  const messageId = React.useId()
  return (
    <div
      data-slot="detail-box-error"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 py-0.5 text-[13px] leading-5 text-status-danger-text"
    >
      <span id={messageId} role="alert">
        {message}
      </span>
      {onRetry && (
        <Button
          ref={retryRef}
          size="compact"
          variant="raised"
          aria-describedby={messageId}
          onClick={onRetry}
        >
          <IconRefresh aria-hidden="true" stroke={1.75} className="text-icon" />
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

type DetailBoxStatus = "ready" | "loading" | "error"

type DetailBoxProps = Omit<React.ComponentProps<"div">, "ref"> & {
  /** Maximum height: 240px (summary), 288px (detail), 320px (reasoning) or 640px (delegation). */
  size?: DetailBoxSize
  status?: DetailBoxStatus
  /** Live: follows the end until the person scrolls up. */
  follow?: boolean
  /** With the nested detail's 1px line, which the fade covers. */
  nested?: boolean
  /** Scrolls only with rows that don't open: the limit goes away when a step has its own detail. */
  flatOnly?: boolean
  /** The name of the region when it scrolls, such as "Comments read". */
  label?: string
  loadingLabel?: string
  /** Wait before the skeleton, so a fast load doesn't flash. */
  loadingDelay?: number
  errorMessage?: React.ReactNode
  retryLabel?: string
  onRetry?: () => void
}

function DetailBox({
  size = "detail",
  status = "ready",
  follow = false,
  nested = false,
  flatOnly = false,
  label = "Details",
  loadingLabel,
  loadingDelay,
  errorMessage,
  retryLabel,
  onRetry,
  className,
  children,
  ...props
}: DetailBoxProps) {
  const focus = useKeepFocus<HTMLDivElement>(status)
  const retry =
    onRetry &&
    (() => {
      focus.arm()
      onRetry()
    })
  return (
    <div
      ref={focus.ref}
      tabIndex={-1}
      data-slot="detail-box"
      data-status={status}
      className={cn("min-w-0 outline-none", className)}
      {...props}
    >
      {status === "loading" && (
        <DetailSkeleton label={loadingLabel} delay={loadingDelay} />
      )}
      {status === "error" && (
        <DetailError
          message={errorMessage}
          retryLabel={retryLabel}
          onRetry={retry}
        />
      )}
      {status === "ready" && (
        <DetailBoxScroll
          size={size}
          follow={follow}
          nested={nested}
          flatOnly={flatOnly}
          label={label}
        >
          {children}
        </DetailBoxScroll>
      )}
    </div>
  )
}

type DetailItem = {
  label: string
  value: React.ReactNode
  /** Platform IDs, in a mono font. */
  mono?: boolean
}

type DetailListProps = Omit<React.ComponentProps<"dl">, "children"> & {
  items: DetailItem[]
  /** `small` sets the value at 12px, as in the receipt. */
  size?: "default" | "small"
  /** `false` removes the border and the background, for a list already inside a card. */
  framed?: boolean
}

function DetailList({
  items,
  size = "default",
  framed = true,
  className,
  ...props
}: DetailListProps) {
  return (
    <dl
      data-slot="detail-list"
      className={cn(
        "grid grid-cols-[120px_minmax(0,1fr)] gap-x-3 gap-y-1 px-3 py-2.5",
        framed && "rounded-lg border border-border bg-background",
        className,
      )}
      {...props}
    >
      {items.map((item, index) => (
        <React.Fragment key={`${index}:${item.label}`}>
          <dt className="text-xs leading-5 text-muted-foreground">
            {item.label}
          </dt>
          <dd
            className={cn(
              "min-w-0 text-foreground tabular-nums",
              size === "small" ? "text-xs/5" : "text-[13px]/5",
              item.mono && "font-mono text-xs/5 tracking-normal",
            )}
          >
            {item.value}
          </dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

export type {
  DetailBoxProps,
  DetailBoxSize,
  DetailBoxStatus,
  DetailErrorProps,
  DetailItem,
  DetailListProps,
  DetailSkeletonProps,
}
export { DetailBox, DetailError, DetailFade, DetailList, DetailSkeleton }
