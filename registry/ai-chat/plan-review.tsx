"use client"

import { IconInfoCircle } from "@tabler/icons-react"
import type * as React from "react"

import { useControllableState } from "./chat-hooks"
import type { RequestBannerProps } from "./request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  type RequestConfirmation,
  RequestFrame,
  RequestNote,
  RequestTitle,
  useConfirmedAction,
} from "./request-frame"

type PlanStatus = "pending" | "resolving" | "adjusting" | "approved" | "error"

type PlanReviewProps = Pick<
  RequestBannerProps,
  "open" | "defaultOpen" | "onOpenChange" | "className" | "announce"
> & {
  /** The subject of the collapsed banner: "Holiday 2026 campaign, 3 ad sets". */
  summary: string
  /** The agent's reason; by default, "Can I go ahead with this plan?". */
  title?: React.ReactNode
  /** The plan in markdown (ChatProse). Scrolls inside the card. */
  children: React.ReactNode
  /** The name of the plan area for screen readers. */
  planLabel?: string
  /** What the plan changes: "Will create 3 ad sets and use up to $1,200/day". */
  impact?: React.ReactNode
  status?: PlanStatus
  approveLabel?: string
  adjustLabel?: string
  onApprove?: () => void
  /** The app moves the focus to the composer with "Change in the plan: "; the banner collapses and, without that, the focus goes to the chevron. */
  onAdjust?: () => void
  onRetry?: () => void
  error?: React.ReactNode
  confirmation?: RequestConfirmation
  /** What stays in the conversation once the plan is approved: the record and the work that starts. */
  resolution?: React.ReactNode
  announcement?: string
}

function PlanActions(
  props: PlanReviewProps & { failed: boolean; onAdjust: () => void },
) {
  const resolving = props.status === "resolving"
  const [approve, dialog] = useConfirmedAction(props.confirmation, () =>
    props.onApprove?.(),
  )
  return (
    <RequestActions
      start={
        <RequestButton
          look="ghost"
          disabled={resolving}
          onClick={props.onAdjust}
        >
          {props.adjustLabel ?? "Adjust the plan"}
        </RequestButton>
      }
    >
      <RequestButton
        look="primary"
        disabled={resolving}
        busy={resolving}
        onClick={props.failed ? (props.onRetry ?? approve) : approve}
      >
        {props.failed ? "Try again" : (props.approveLabel ?? "Approve plan")}
      </RequestButton>
      {dialog}
    </RequestActions>
  )
}

/* Asks for a yes to a plan before the agent carries it out. Adjusting does not answer: it hands the turn to the composer. */
function PlanReview(props: PlanReviewProps) {
  const { status = "pending", planLabel = "Plan" } = props
  const [open, setOpen] = useControllableState({
    value: props.open,
    defaultValue: props.defaultOpen ?? status !== "adjusting",
    onChange: props.onOpenChange,
  })
  const failed = status === "error" || Boolean(props.error)
  const adjust = () => {
    setOpen(false)
    props.onAdjust?.()
  }
  return (
    <RequestFrame
      slot="plan-review"
      status={status}
      resolved={status === "approved"}
      resolution={props.resolution}
      announcement={props.announcement}
      label="Plan to approve"
      summary={
        status === "adjusting" ? "waiting for your change" : props.summary
      }
      error={
        props.error ||
        (status === "error"
          ? "The answer to the plan couldn't be sent."
          : undefined)
      }
      busy={status === "resolving"}
      open={open}
      onOpenChange={setOpen}
      announce={props.announce}
      className={props.className}
    >
      <RequestTitle>
        {props.title ?? "Can I go ahead with this plan?"}
      </RequestTitle>
      <RequestCard>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the plan scrolls, and the area needs focus to scroll with the keyboard
          tabIndex={0}
          aria-label={planLabel}
          data-slot="plan-review-plan"
          className="max-h-72 overflow-auto overscroll-contain px-3 py-2.5 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring [&_ol>li::marker]:text-faint-foreground [&_ol>li::marker]:tabular-nums"
        >
          {props.children}
        </section>
        {props.impact && (
          <RequestNote
            icon={IconInfoCircle}
            className="border-t border-border-subtle px-3 py-2 text-xs leading-4"
          >
            {props.impact}
          </RequestNote>
        )}
      </RequestCard>
      <PlanActions {...props} failed={failed} onAdjust={adjust} />
    </RequestFrame>
  )
}

export type { PlanReviewProps, PlanStatus }
export { PlanReview }
