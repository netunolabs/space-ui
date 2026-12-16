"use client"

import { IconFingerprint } from "@tabler/icons-react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@ui-sdk/react/drawer"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import { useChange, useControllableState } from "./chat-hooks"
import { ChatTime } from "./chat-time"
import {
  Act,
  hint,
  type MobileApprovalAction,
  type MobileApprovalStatus,
  Pager,
  ResultPanel,
  results,
  tall,
  useSwipePager,
} from "./mobile-approval.parts"

type MobileApprovalDetail = { label: string; value: string }

type MobileApprovalProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Renders the sheet into this element; without a value it stays in place, in the top layer. */
  container?: HTMLElement | null
  status?: MobileApprovalStatus
  agentName: string
  agentHue?: AgentHue
  requestedAt: DateInput
  /** The reference for "5 min ago"; without it, the clock runs by itself. */
  now?: DateInput
  summary: string
  /** The before and after in label and value rows: Today, Proposed, Until. */
  details?: MobileApprovalDetail[]
  /** The result text: what changes, what stays, why it expired or needs the computer. */
  outcome?: string
  /** With text, Approve asks for the fingerprint and the hint explains why. */
  biometricHint?: string
  /** The position among the pending ones, as in "2 of 3 pending". */
  position?: number
  total?: number
  /** Approve and Decline spin until the returned Promise settles. */
  onAction?: (action: MobileApprovalAction) => unknown
  className?: string
}

type HeadProps = Pick<
  MobileApprovalProps,
  "agentName" | "agentHue" | "requestedAt" | "now" | "summary"
> & { summaryRef: React.RefObject<HTMLParagraphElement | null> }

function RequestHead(props: HeadProps) {
  return (
    <>
      <div className="flex items-center gap-2 text-[15px] leading-5 font-medium">
        <AgentAvatar hue={props.agentHue} size={20} />
        <DrawerTitle className="min-w-0 truncate text-[15px] leading-5 font-medium">
          {props.agentName}
        </DrawerTitle>
        <ChatTime
          date={props.requestedAt}
          format="relative"
          now={props.now}
          className="ml-auto text-[13px] text-muted-foreground"
        />
      </div>
      <DrawerDescription
        ref={props.summaryRef}
        tabIndex={-1}
        className="mt-2.5 text-base leading-6 text-foreground outline-none"
      >
        {props.summary}
      </DrawerDescription>
    </>
  )
}

type PendingProps = Pick<
  MobileApprovalProps,
  "details" | "biometricHint" | "position" | "total" | "onAction"
>

function PendingView({
  details,
  biometricHint,
  position,
  total,
  onAction,
}: PendingProps) {
  const paged = position !== undefined && total !== undefined && total > 1
  return (
    <>
      {details && details.length > 0 && (
        <dl className="mt-3.5 divide-y divide-border-subtle rounded-[10px] px-3 text-[15px] leading-5 ring-1 ring-border">
          {details.map((row) => (
            <div
              key={row.label}
              className="flex justify-between gap-3 py-[9px]"
            >
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="text-right text-foreground tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-4 grid gap-2">
        <Button
          className={tall}
          pendingAnnouncement="Approving"
          onClick={() => onAction?.("approve")}
        >
          <span data-show="pending">
            <Spinner className="size-3.5" />
          </span>
          {biometricHint && (
            <IconFingerprint
              data-show="idle"
              aria-hidden="true"
              stroke={1.75}
              className="size-[18px]"
            />
          )}
          Approve
        </Button>
        <Button
          variant="raised"
          className={tall}
          pendingAnnouncement="Declining"
          onClick={() => onAction?.("reject")}
        >
          <span data-show="pending">
            <Spinner className="size-3.5" />
          </span>
          Decline
        </Button>
        <Act
          def={{
            action: "open-conversation",
            label: "Open conversation",
            kind: "ghost",
          }}
          onAction={onAction}
        />
      </div>
      {biometricHint && <p className={hint}>{biometricHint}</p>}
      {paged && <Pager position={position} total={total} onAction={onAction} />}
    </>
  )
}

/* The sheet opened from the notification: approve or decline without opening the conversation; the result takes focus. */
function MobileApproval({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  container,
  status = "pending",
  outcome,
  position,
  total,
  onAction,
  className,
  ...request
}: MobileApprovalProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const { announce, region } = useAnnouncer("request-announcer")
  const resultRef = React.useRef<HTMLDivElement>(null)
  const summaryRef = React.useRef<HTMLParagraphElement>(null)
  useChange(status, (next) => {
    if (next === "pending") {
      summaryRef.current?.focus()
      return
    }
    announce(`${results[next].title}.`)
    resultRef.current?.focus()
  })
  const act = (action: MobileApprovalAction) => {
    const result = onAction?.(action)
    if (action === "dismiss") setOpen(false)
    return result
  }
  const more = (total ?? 0) > 1
  const result = status === "pending" ? undefined : status
  const withHead = !result || result === "needs-desktop"
  const swipe = useSwipePager({ position, total, onAction: act })
  return (
    <Drawer
      side="bottom"
      open={open}
      onOpenChange={(next) => setOpen(next)}
      container={container ?? undefined}
    >
      <DrawerBackdrop className="bg-backdrop" />
      <DrawerContent
        initialFocus="content"
        data-slot="mobile-approval"
        data-status={status}
        className={cn(
          "max-h-[92dvh] w-full overflow-auto rounded-t-xl bg-background px-4 pb-[max(28px,env(safe-area-inset-bottom))] text-foreground shadow-popover outline-none",
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="mx-auto grid h-6 w-12 place-items-center"
        >
          <span className="h-1 w-9 rounded-full bg-input" />
        </div>
        {result === "needs-desktop" && (
          <RequestHead {...request} summaryRef={summaryRef} />
        )}
        {result ? (
          <ResultPanel
            status={result}
            outcome={outcome}
            titled={!withHead}
            more={more}
            remaining={(total ?? 1) - 1}
            onAction={act}
            resultRef={resultRef}
          />
        ) : (
          <div data-slot="mobile-approval-request" {...swipe}>
            <RequestHead {...request} summaryRef={summaryRef} />
            <PendingView
              details={request.details}
              biometricHint={request.biometricHint}
              position={position}
              total={total}
              onAction={act}
            />
          </div>
        )}
        {region}
      </DrawerContent>
    </Drawer>
  )
}

export type {
  MobileApprovalAction,
  MobileApprovalStatus,
} from "./mobile-approval.parts"
export type { MobileApprovalDetail, MobileApprovalProps }
export { MobileApproval }
