"use client"

import {
  type Icon,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconClock,
  IconDeviceDesktop,
  IconX,
} from "@tabler/icons-react"
import { DrawerTitle } from "@ui-sdk/react/drawer"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { formatNumber } from "./chat-format"

type MobileApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "expired"
  | "needs-desktop"

type MobileApprovalAction =
  | "approve"
  | "reject"
  | "open-conversation"
  | "previous"
  | "next"
  | "undo"
  | "explain"
  | "dismiss"
  | "open-desktop"
  | "show-summary"

const tall = "h-11 w-full rounded-[10px] text-[15px]"

type ActionButton = {
  action: MobileApprovalAction
  label: string
  kind: "primary" | "raised" | "ghost"
  icon?: Icon
}

type ResultView = {
  title: string
  icon: Icon
  tone: string
  actions: (more: boolean) => ActionButton[]
}

const next = (more: boolean): ActionButton =>
  more
    ? { action: "next", label: "Next pending", kind: "primary" }
    : { action: "dismiss", label: "Close", kind: "primary" }

const neutral = "bg-surface-recessed text-muted-foreground"

const results: Record<Exclude<MobileApprovalStatus, "pending">, ResultView> = {
  approved: {
    title: "Approved",
    icon: IconCircleCheck,
    tone: "bg-status-success/12 text-status-success-text",
    actions: (more) => [
      next(more),
      { action: "undo", label: "Undo", kind: "raised" },
    ],
  },
  rejected: {
    title: "Declined",
    icon: IconX,
    tone: neutral,
    actions: (more) => [
      next(more),
      { action: "explain", label: "Give the reason", kind: "ghost" },
    ],
  },
  expired: {
    title: "This request expired",
    icon: IconClock,
    tone: neutral,
    actions: () => [
      {
        action: "open-conversation",
        label: "Open conversation",
        kind: "primary",
      },
      { action: "dismiss", label: "Dismiss", kind: "ghost" },
    ],
  },
  "needs-desktop": {
    title: "Better reviewed on the computer",
    icon: IconDeviceDesktop,
    tone: neutral,
    actions: () => [
      {
        action: "open-desktop",
        label: "Open on the computer",
        kind: "primary",
        icon: IconDeviceDesktop,
      },
      { action: "show-summary", label: "View summary", kind: "ghost" },
    ],
  },
}

type ActProps = {
  def: ActionButton
  onAction?: (action: MobileApprovalAction) => unknown
}

const variants = {
  primary: "default",
  raised: "raised",
  ghost: "quiet",
} as const

function Act({ def, onAction }: ActProps) {
  const Glyph = def.icon
  return (
    <Button
      variant={variants[def.kind]}
      className={tall}
      onClick={() => onAction?.(def.action)}
    >
      {Glyph && (
        <Glyph aria-hidden="true" stroke={1.75} className="size-[18px]" />
      )}
      {def.label}
    </Button>
  )
}

const hint = "mt-2 text-center text-[13px] leading-[18px] text-muted-foreground"

type PagerProps = {
  position: number
  total: number
  onAction?: (action: MobileApprovalAction) => unknown
}

function Pager({ position, total, onAction }: PagerProps) {
  return (
    <div className="mt-1.5 flex items-center justify-center gap-1 text-[13px] text-muted-foreground tabular-nums">
      <Button
        variant="quiet"
        size="icon"
        aria-label="Previous request"
        className="size-11"
        disabled={position <= 1}
        focusableWhenDisabled
        onClick={() => onAction?.("previous")}
      >
        <IconChevronLeft
          aria-hidden="true"
          stroke={1.75}
          className="size-[18px]"
        />
      </Button>
      <span aria-live="polite">
        {position} of {total} pending
      </span>
      <Button
        variant="quiet"
        size="icon"
        aria-label="Next request"
        className="size-11"
        disabled={position >= total}
        focusableWhenDisabled
        onClick={() => onAction?.("next")}
      >
        <IconChevronRight
          aria-hidden="true"
          stroke={1.75}
          className="size-[18px]"
        />
      </Button>
    </div>
  )
}

type SwipeStart = { x: number; y: number; id: number }

/* A sideways finger swipe moves between the pending ones; vertical stays with the sheet, which scrolls and closes. */
function useSwipePager({ position, total, onAction }: Partial<PagerProps>) {
  const start = React.useRef<SwipeStart | null>(null)
  if (position === undefined || total === undefined || total < 2) return {}
  const swipe = (dx: number) => {
    if (dx < 0 && position < total) onAction?.("next")
    if (dx > 0 && position > 1) onAction?.("previous")
  }
  return {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse" || !event.isPrimary) return
      start.current = {
        x: event.clientX,
        y: event.clientY,
        id: event.pointerId,
      }
    },
    onPointerUp: (event: React.PointerEvent) => {
      const from = start.current
      start.current = null
      if (!from || from.id !== event.pointerId) return
      const dx = event.clientX - from.x
      const dy = event.clientY - from.y
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) swipe(dx)
    },
    onPointerCancel: () => {
      start.current = null
    },
    className: "touch-pan-y",
  }
}

type ResultProps = {
  status: Exclude<MobileApprovalStatus, "pending">
  outcome?: string
  titled: boolean
  more: boolean
  remaining: number
  onAction?: (action: MobileApprovalAction) => unknown
  resultRef: React.RefObject<HTMLDivElement | null>
}

function ResultPanel({
  status,
  outcome,
  titled,
  more,
  remaining,
  onAction,
  resultRef,
}: ResultProps) {
  const view = results[status]
  const title = "text-[17px] leading-6 font-semibold text-foreground"
  return (
    <div
      ref={resultRef}
      tabIndex={-1}
      data-slot="mobile-approval-result"
      className={cn(
        "grid justify-items-center pt-3 text-center outline-none",
        status === "needs-desktop" && "pt-5",
      )}
    >
      <span
        className={cn(
          "mb-2.5 grid size-11 place-items-center rounded-full",
          view.tone,
        )}
      >
        <view.icon aria-hidden="true" stroke={1.75} className="size-5" />
      </span>
      {titled ? (
        <DrawerTitle className={title}>{view.title}</DrawerTitle>
      ) : (
        <p className={title}>{view.title}</p>
      )}
      {outcome && (
        <p className="mt-1 text-[15px] leading-[22px] text-muted-foreground">
          {outcome}
        </p>
      )}
      <div className="mt-4 grid w-full gap-2">
        {view.actions(more).map((def) => (
          <Act key={def.action} def={def} onAction={onAction} />
        ))}
      </div>
      {status === "approved" && more && (
        <p className={hint}>{formatNumber(remaining)} pending left</p>
      )}
      {status === "needs-desktop" && (
        <p className={hint}>
          The app opens this request the next time you sign in on the computer.
        </p>
      )}
    </div>
  )
}

export type { ActionButton, MobileApprovalAction, MobileApprovalStatus }
export { Act, hint, Pager, ResultPanel, results, tall, useSwipePager }
