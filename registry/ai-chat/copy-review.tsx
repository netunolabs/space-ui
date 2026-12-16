"use client"

import { cn } from "cn"
import * as React from "react"

import type { AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { ChatCard, ChatCardBody } from "./chat-card"
import { type DateInput, formatCount } from "./chat-format"
import { useChange, useControllableState } from "./chat-hooks"
import {
  Finish,
  ReviewHeader,
  STALE_TEXT,
  StaleNotice,
} from "./copy-review.parts"
import {
  type CopyDecision,
  type CopyDecisions,
  type CopyReviewMode,
  type CopySegment,
  ReviewText,
  resolveCopy,
  suggestionsOf,
} from "./copy-review.text"

type CopyReviewProps = Omit<
  React.ComponentProps<"section">,
  "ref" | "children" | "defaultValue" | "onKeyDown"
> & {
  /** The name of the region: "Holiday Kit caption review". */
  label: string
  /** The text in segments: what stays the same is text; a suggestion has what goes out, what goes in and the reason. */
  segments: CopySegment[]
  value?: CopyDecisions
  defaultValue?: CopyDecisions
  onValueChange?: (value: CopyDecisions) => void
  mode?: CopyReviewMode
  defaultMode?: CopyReviewMode
  onModeChange?: (mode: CopyReviewMode) => void
  agentName?: string
  agentHue?: AgentHue
  /** Receives the final text. A Promise keeps the button spinning until it settles. */
  onApply?: (text: string) => unknown
  /** When the text went into the post; swaps the button for the confirmation. */
  appliedAt?: DateInput
  /** The post changed after the review. */
  stale?: boolean
  onReviewAgain?: () => void
}

function tally(ids: string[], decisions: CopyDecisions) {
  const accepted = ids.filter((id) => decisions[id] === "accepted").length
  const rejected = ids.filter((id) => decisions[id] === "rejected").length
  const pending = ids.filter((id) => !decisions[id])
  const done = [
    accepted && formatCount(accepted, "accepted", "accepted"),
    rejected && formatCount(rejected, "declined", "declined"),
  ].filter(Boolean)
  const head = pending.length
    ? formatCount(pending.length, "suggestion", "suggestions")
    : "All reviewed"
  return { pending, head, done: done.join(", ") }
}

const remaining = (count: number) =>
  count
    ? `${formatCount(count, "suggestion", "suggestions")} left.`
    : "All suggestions were reviewed."

/* The next pending one in the given direction, wrapping to the start (or the end) of the list. */
function nextPending(ids: string[], open: string[], from: number, dir: 1 | -1) {
  const ahead = open.filter((id) =>
    dir > 0 ? ids.indexOf(id) > from : from >= 0 && ids.indexOf(id) < from,
  )
  return dir > 0 ? (ahead[0] ?? open[0]) : (ahead.at(-1) ?? open.at(-1))
}

type ReviewOptions = Pick<
  CopyReviewProps,
  "segments" | "value" | "defaultValue" | "onValueChange"
>

function useReview({
  segments,
  value,
  defaultValue,
  onValueChange,
}: ReviewOptions) {
  const [decisions, setDecisions] = useControllableState<CopyDecisions>({
    value,
    defaultValue: defaultValue ?? {},
    onChange: onValueChange,
  })
  const [active, setActive] = React.useState<string | null>(null)
  const quiet = React.useRef(false)
  const { announce, region } = useAnnouncer("request-announcer")
  const nodes = React.useRef(new Map<string, HTMLSpanElement>())
  const applyRef = React.useRef<HTMLButtonElement>(null)
  const focusNext = React.useRef<string | null>(null)
  const ids = suggestionsOf(segments).map((item) => item.id)
  const counts = tally(ids, decisions)

  React.useEffect(() => {
    const target = focusNext.current
    if (!target) return
    focusNext.current = null
    const node =
      target === "apply" ? applyRef.current : nodes.current.get(target)
    node?.focus()
  })

  const settle = (next: CopyDecisions, from: number) => {
    setDecisions(next)
    const left = ids.filter((id) => !next[id])
    const following = nextPending(ids, left, from, 1) ?? null
    setActive(following)
    focusNext.current = following ?? "apply"
    announce(remaining(left.length))
  }
  const decide = (id: string, decision: CopyDecision) =>
    settle({ ...decisions, [id]: decision }, ids.indexOf(id))
  const decideAll = (decision: CopyDecision) =>
    settle(
      Object.fromEntries(ids.map((id) => [id, decisions[id] ?? decision])),
      ids.length,
    )
  const step = (dir: 1 | -1) => {
    const focused = ids.find(
      (id) => nodes.current.get(id) === document.activeElement,
    )
    const at = ids.indexOf(active ?? focused ?? "")
    const target = nextPending(ids, counts.pending, at, dir)
    if (!target) return
    setActive(target)
    nodes.current.get(target)?.focus()
  }
  const open = (id: string) => {
    if (!quiet.current) setActive(id)
  }
  /* Closes the bar and returns focus to the change without that focus reopening it. */
  const close = () => {
    const node = active ? nodes.current.get(active) : undefined
    setActive(null)
    quiet.current = true
    node?.focus()
    quiet.current = false
  }
  const focusStart = () => {
    const first = counts.pending[0]
    const node = first ? nodes.current.get(first) : applyRef.current
    node?.focus()
  }
  const keys: Record<string, (() => void) | undefined> = {
    escape: active ? close : undefined,
    j: () => step(1),
    k: () => step(-1),
    a: active ? () => decide(active, "accepted") : undefined,
    r: active ? () => decide(active, "rejected") : undefined,
  }
  return {
    ...counts,
    decisions,
    active,
    open,
    decide,
    decideAll,
    focusStart,
    keys,
    nodes,
    applyRef,
    announce,
    region,
  }
}

type StaleOptions = {
  stale: boolean
  review: Pick<ReturnType<typeof useReview>, "announce" | "focusStart">
  root: React.RefObject<HTMLElement | null>
  onReviewAgain?: () => void
}

/* The notice leaves with Review again: focus lost to the body goes to the start of the new review, or to the region when nothing takes it. */
function useStaleNotice({ stale, review, root, onReviewAgain }: StaleOptions) {
  const pressed = React.useRef(false)
  useChange(stale, (now) => {
    if (now) review.announce(STALE_TEXT)
    else if (pressed.current && document.activeElement === document.body) {
      review.focusStart()
      if (document.activeElement === document.body)
        root.current?.focus({ preventScroll: true })
    }
    if (!now) pressed.current = false
  })
  return () => {
    pressed.current = true
    onReviewAgain?.()
  }
}

/* The Copy editor's suggestions: clicking or focusing a change opens Accept and Decline; J, K, A and R work in the block. */
function CopyReview({
  label,
  segments,
  value,
  defaultValue,
  onValueChange,
  mode: modeProp,
  defaultMode = "changes",
  onModeChange,
  agentName = "Copy editor",
  agentHue = "aurora",
  onApply,
  appliedAt,
  stale,
  onReviewAgain,
  className,
  ...props
}: CopyReviewProps) {
  const review = useReview({ segments, value, defaultValue, onValueChange })
  const [mode, setMode] = useControllableState({
    value: modeProp,
    defaultValue: defaultMode,
    onChange: onModeChange,
  })
  const [frame, setFrame] = React.useState<HTMLElement | null>(null)
  const root = React.useRef<HTMLElement>(null)
  const reviewAgain = useStaleNotice({
    stale: Boolean(stale),
    review,
    root,
    onReviewAgain,
  })
  const onKeyDown = (event: React.KeyboardEvent) => {
    const typing = (event.target as HTMLElement).matches("input, textarea")
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return
    const run = mode === "changes" && review.keys[event.key.toLowerCase()]
    if (!run) return
    event.preventDefault()
    run()
  }
  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label={label}
      data-slot="copy-review"
      onKeyDown={onKeyDown}
      className={cn("min-w-0 outline-none", className)}
      {...props}
    >
      <ChatCard ref={setFrame} overflow="visible" className="relative">
        <ReviewHeader
          {...{ agentName, agentHue, mode }}
          head={review.head}
          done={review.done}
          pending={review.pending.length}
          onModeChange={setMode}
          onDecideAll={review.decideAll}
        />
        {stale && <StaleNotice onReviewAgain={reviewAgain} />}
        <ChatCardBody className="text-sm leading-[22px] text-foreground">
          <ReviewText
            {...{ segments, mode, frame }}
            decisions={review.decisions}
            active={review.active}
            nodes={review.nodes}
            onOpen={review.open}
            onDecide={review.decide}
          />
          {review.pending.length === 0 && (
            <Finish
              text={resolveCopy(segments, review.decisions)}
              applyRef={review.applyRef}
              announce={review.announce}
              {...{ onApply, appliedAt }}
            />
          )}
        </ChatCardBody>
      </ChatCard>
      {review.region}
    </section>
  )
}

export type {
  CopyDecision,
  CopyDecisions,
  CopyReviewMode,
  CopySegment,
  CopySuggestion,
} from "./copy-review.text"
export type { CopyReviewProps }
export { CopyReview }
