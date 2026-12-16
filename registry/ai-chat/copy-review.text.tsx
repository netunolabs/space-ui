"use client"

import { IconCheck, IconX } from "@tabler/icons-react"
import * as React from "react"

import { IconAction } from "./icon-action"

type CopySuggestion = {
  /** Unique in the text: the decisions, the focus and the React key use the id. */
  id: string
  /** The excerpt that goes out. */
  remove: string
  /** The excerpt that takes its place. */
  insert: string
  /** The reason, such as "Agreement" or "Banned term: free". */
  reason: string
}

type CopySegment = string | CopySuggestion

type CopyDecision = "accepted" | "rejected"

type CopyDecisions = Partial<Record<string, CopyDecision>>

type CopyReviewMode = "changes" | "final"

const suggestionsOf = (segments: CopySegment[]) =>
  segments.filter(
    (segment): segment is CopySuggestion => typeof segment !== "string",
  )

/* The text as it will be: the pending suggestion goes in, as in "Final text". */
function resolveCopy(segments: CopySegment[], decisions: CopyDecisions) {
  return segments
    .map((segment) => {
      if (typeof segment === "string") return segment
      return decisions[segment.id] === "rejected"
        ? segment.remove
        : segment.insert
    })
    .join("")
}

type ChangeProps = {
  suggestion: CopySuggestion
  decision?: CopyDecision
  mode: CopyReviewMode
  active: boolean
  register: (id: string, node: HTMLSpanElement | null) => void
  onOpen: (id: string) => void
}

function Change({
  suggestion,
  decision,
  mode,
  active,
  register,
  onOpen,
}: ChangeProps) {
  const ref = (node: HTMLSpanElement | null) => register(suggestion.id, node)
  if (mode === "final" || decision)
    return (
      <span ref={ref} data-slot="copy-change" data-decision={decision}>
        {decision === "rejected" ? suggestion.remove : suggestion.insert}
      </span>
    )
  const open = () => onOpen(suggestion.id)
  return (
    // biome-ignore lint/a11y/useSemanticElements: the <button> becomes a block and doesn't break the line mid-text
    <span
      ref={ref}
      data-slot="copy-change"
      data-active={active || undefined}
      role="button"
      tabIndex={0}
      aria-description={`Suggestion: ${suggestion.reason}`}
      onClick={open}
      onFocus={open}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return
        event.preventDefault()
        open()
      }}
      className="rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring data-active:ring-2 data-active:ring-ring/40"
    >
      <del className="mr-[3px] text-status-danger-text line-through">
        {suggestion.remove}
      </del>
      <span className="sr-only">, replace with </span>
      <ins className="rounded-[3px] bg-status-success/12 px-px text-status-success-text underline decoration-1 underline-offset-3">
        {suggestion.insert}
      </ins>
    </span>
  )
}

type ChangeToolbarProps = {
  reason: string
  anchor: HTMLElement | null
  frame: HTMLElement | null
  onDecide: (decision: CopyDecision) => void
}

/* Sits in the DOM right after the change: Tab goes from it to Accept and Decline. */
function ChangeToolbar({
  reason,
  anchor,
  frame,
  onDecide,
}: ChangeToolbarProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [spot, setSpot] = React.useState({ top: 0, left: 0 })
  React.useLayoutEffect(() => {
    if (!anchor || !frame) return
    const place = () => {
      const line = anchor.getClientRects()[0] ?? anchor.getBoundingClientRect()
      const box = frame.getBoundingClientRect()
      const width = ref.current?.offsetWidth ?? 0
      setSpot({
        top: line.bottom - box.top + 6,
        left: Math.max(
          8,
          Math.min(line.left - box.left, box.width - width - 8),
        ),
      })
    }
    place()
    window.addEventListener("resize", place)
    return () => window.removeEventListener("resize", place)
  }, [anchor, frame])
  return (
    // biome-ignore lint/a11y/useSemanticElements: a <fieldset> is a block and doesn't fit inside the text
    <span
      ref={ref}
      role="group"
      aria-label="Suggestion"
      data-slot="copy-change-toolbar"
      style={spot}
      className="absolute z-10 flex items-center gap-0.5 rounded-lg bg-popover py-1 pr-1 pl-1.5 text-xs leading-5 shadow-popover"
    >
      <span className="mr-0.5 inline-flex h-5 items-center rounded-md bg-surface-recessed px-1.5 whitespace-nowrap text-muted-foreground">
        {reason}
      </span>
      <IconAction
        size="xs"
        label="Accept"
        icon={IconCheck}
        shortcut="a"
        side="bottom"
        onClick={() => onDecide("accepted")}
      />
      <IconAction
        size="xs"
        label="Decline"
        icon={IconX}
        shortcut="r"
        side="bottom"
        onClick={() => onDecide("rejected")}
      />
    </span>
  )
}

type ReviewTextProps = {
  segments: CopySegment[]
  decisions: CopyDecisions
  mode: CopyReviewMode
  active: string | null
  nodes: React.RefObject<Map<string, HTMLSpanElement>>
  frame: HTMLElement | null
  onOpen: (id: string) => void
  onDecide: (id: string, decision: CopyDecision) => void
}

function ReviewText({
  segments,
  decisions,
  mode,
  active,
  nodes,
  frame,
  onOpen,
  onDecide,
}: ReviewTextProps) {
  const register = (id: string, node: HTMLSpanElement | null) => {
    if (node) nodes.current.set(id, node)
    else nodes.current.delete(id)
  }
  return (
    <div data-slot="copy-review-text">
      {segments.map((segment, index) => {
        if (typeof segment === "string")
          return (
            <React.Fragment key={`text-${index}`}>{segment}</React.Fragment>
          )
        const decision = decisions[segment.id]
        const on = active === segment.id && mode === "changes" && !decision
        return (
          <React.Fragment key={segment.id}>
            <Change
              suggestion={segment}
              decision={decision}
              mode={mode}
              active={on}
              register={register}
              onOpen={onOpen}
            />
            {on && (
              <ChangeToolbar
                reason={segment.reason}
                anchor={nodes.current.get(segment.id) ?? null}
                frame={frame}
                onDecide={(next) => onDecide(segment.id, next)}
              />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export type {
  CopyDecision,
  CopyDecisions,
  CopyReviewMode,
  CopySegment,
  CopySuggestion,
}
export { ReviewText, resolveCopy, suggestionsOf }
