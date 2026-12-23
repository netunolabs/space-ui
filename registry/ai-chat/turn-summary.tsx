"use client"

import { IconHistory } from "@tabler/icons-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { useKitText } from "@/components/ui/kit-text"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import { useChange } from "./chat-hooks"
import { DetailError, DetailSkeleton } from "./detail-box"
import { turnSummaryText } from "./turn-summary.text"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowNested,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"
import {
  hasContent,
  SpentVerb,
  useKeepFocus,
  useSpentTitle,
  useWorkOpen,
  type WorkOpenProps,
  type WorkRootAttrs,
} from "./work-row.helpers"

type TurnDetail = "idle" | "loading" | "error" | "ready"

type TurnSummaryProps = Omit<WorkRootAttrs, "onLoad"> &
  WorkOpenProps & {
    status?: "running" | "done"
    /** Seconds of the finished turn; without it, the line says only "Worked". */
    duration?: number
    /** Start of the running turn: the time ticks in the object's ink. */
    startedAt?: DateInput
    now?: DateInput
    /** The detail on demand: `idle` until it opens, then `loading` and `ready` or `error`. */
    detail?: TurnDetail
    /** Asks for the detail while still `idle`: on open and after 80 ms of hover. */
    onLoad?: () => void
    /** "Try again" after a failure; without it, calls `onLoad`. */
    onRetry?: () => void
    /** With a value, "Load earlier activity" sits at the top. A Promise keeps the button busy. */
    onLoadOlder?: () => unknown
    /** The summaries and the rows of the turn. */
    children?: React.ReactNode
  }

const PRELOAD_MS = 80

const focusRing =
  "rounded-lg outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"

/* Preloads with the mouse resting 80 ms on the header, as when hovering a link. */
function usePreload(load: () => void) {
  const timer = React.useRef<number | undefined>(undefined)
  const latest = React.useRef(load)
  React.useEffect(() => {
    latest.current = load
  })
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  return {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== "mouse") return
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => latest.current(), PRELOAD_MS)
    },
    onPointerLeave: () => window.clearTimeout(timer.current),
  }
}

/* The node that takes the focus and the one that returns it when it goes away: the skeleton, "Try again" and the list. */
function useFocusTarget(detail: TurnDetail) {
  const { ref, keep } = useKeepFocus<HTMLElement>(detail)
  const target = React.useCallback(
    (node: HTMLElement | null) => {
      ref.current = node
      const release = keep(node)
      return () => {
        release?.()
        if (ref.current === node) ref.current = null
      }
    },
    [ref, keep],
  )
  return { target, keep }
}

/* Only with the line open: the hover preload stays silent, and the error is already an alert. */
function useDetailAnnouncer(detail: TurnDetail, open: boolean) {
  const words = useKitText(turnSummaryText)
  const { announce, region } = useAnnouncer("turn-summary-announcer")
  useChange(detail, (next, previous) => {
    if (!open) return
    if (next === "loading" && previous === "idle") announce(words.loading)
    if (next === "ready" && previous === "loading") announce(words.loaded)
  })
  return region
}

type OlderProps = {
  onLoad: () => unknown
  keep: React.RefCallback<HTMLElement>
}

function Older({ onLoad, keep }: OlderProps) {
  const words = useKitText(turnSummaryText)
  return (
    <div className="flex">
      <Button
        ref={keep}
        variant="ghost"
        size="xs"
        className="font-normal text-muted-foreground hover:bg-transparent hover:text-foreground"
        pendingAnnouncement={words.loadingOlder}
        onClick={() => onLoad()}
      >
        <IconHistory
          data-show="idle"
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5"
        />
        <span data-show="pending">
          <Spinner className="size-3.5" />
        </span>
        {words.older}
      </Button>
    </div>
  )
}

/* Collapses the work of a turn into a discreet line, without an icon, so the reply stands alone. */
function TurnSummary({
  status = "done",
  duration,
  startedAt,
  now,
  detail = "ready",
  onLoad,
  onRetry,
  onLoadOlder,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: TurnSummaryProps) {
  const running = status === "running"
  const words = useKitText(turnSummaryText)
  const spent = { verb: words, running, duration }
  const lazy = detail !== "ready" || onLoad !== undefined
  const expandable = lazy || hasContent(children)
  const [isOpen, setOpen] = useWorkOpen(false, {
    open,
    defaultOpen,
    onOpenChange,
  })
  const load = () => {
    if (detail === "idle") onLoad?.()
  }
  const loadOnOpen = React.useEffectEvent(load)
  React.useEffect(() => {
    if (isOpen) loadOnOpen()
  }, [isOpen])
  const preload = usePreload(load)
  const focus = useFocusTarget(detail)
  const announcer = useDetailAnnouncer(detail, expandable && isOpen)
  const title = useSpentTitle(spent)
  return (
    <WorkRowRoot
      status={status}
      collapsible={expandable}
      open={expandable ? isOpen : undefined}
      onOpenChange={setOpen}
      {...props}
    >
      <WorkRowHeader {...(lazy ? preload : {})}>
        <WorkRowTitle title={title}>
          <SpentVerb {...spent} />
        </WorkRowTitle>
        {running && <WorkRowDuration startedAt={startedAt} now={now} strong />}
      </WorkRowHeader>
      {expandable && (
        <WorkRowPanel>
          {detail === "error" && (
            <DetailError retryRef={focus.target} onRetry={onRetry ?? onLoad} />
          )}
          {(detail === "idle" || detail === "loading") && (
            <DetailSkeleton
              ref={focus.target}
              tabIndex={-1}
              label={words.loading}
              className="outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
            />
          )}
          {detail === "ready" && (
            <WorkRowNested
              ref={focus.target}
              tabIndex={-1}
              className={`grid gap-2 ${focusRing}`}
            >
              {onLoadOlder && <Older onLoad={onLoadOlder} keep={focus.keep} />}
              {children}
            </WorkRowNested>
          )}
        </WorkRowPanel>
      )}
      {announcer}
    </WorkRowRoot>
  )
}

export type { TurnDetail, TurnSummaryProps }
export { TurnSummary, turnSummaryText }
