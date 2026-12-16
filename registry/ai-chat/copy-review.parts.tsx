"use client"

import {
  IconAlertTriangle,
  IconCheck,
  IconCircleCheck,
  IconCopy,
  IconKeyboard,
} from "@tabler/icons-react"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { ChatCardActions, ChatCardFooter, ChatCardHeader } from "./chat-card"
import type { DateInput } from "./chat-format"
import { useChange } from "./chat-hooks"
import { ChatTime } from "./chat-time"
import type { CopyDecision, CopyReviewMode } from "./copy-review.text"
import { useCopy } from "./icon-action"
import { QuietToggle } from "./request-frame"

const KEYS_HINT =
  "Shortcuts: J and K move between suggestions, A accepts, R declines"

const STALE_TEXT = "The post text changed after this review."

const modes = [
  { value: "changes", label: "Changes" },
  { value: "final", label: "Final text" },
] as const

const headerButton = "px-1.5 font-normal text-muted-foreground"

type HeaderProps = {
  agentName: string
  agentHue: AgentHue
  head: string
  done: string
  pending: number
  mode: CopyReviewMode
  onModeChange: (mode: CopyReviewMode) => void
  onDecideAll: (decision: CopyDecision) => void
}

/* When space runs out, the actions drop to a second row and the segmented control to a third. */
function ReviewHeader({ pending, onDecideAll, ...props }: HeaderProps) {
  return (
    <ChatCardHeader
      leading={<AgentAvatar hue={props.agentHue} size={14} />}
      className="flex-wrap gap-x-1.5 gap-y-1 text-[13px] whitespace-nowrap text-muted-foreground"
    >
      <span className="shrink-0 text-foreground">{props.agentName}</span>
      <span aria-hidden="true">·</span>
      <span className="min-w-0 truncate">
        {props.head}
        {props.done && (
          <span className="text-faint-foreground"> · {props.done}</span>
        )}
      </span>
      {pending > 0 && (
        <span
          title={KEYS_HINT}
          className="grid size-6 shrink-0 place-items-center text-faint-foreground"
        >
          <IconKeyboard aria-hidden="true" stroke={1.75} className="size-3.5" />
          <span className="sr-only">{KEYS_HINT}</span>
        </span>
      )}
      <ChatCardActions className="min-w-0 shrink flex-wrap justify-end gap-x-0 gap-y-1">
        {pending > 0 && (
          <span className="flex">
            <Button
              size="compact"
              variant="quiet"
              className={headerButton}
              onClick={() => onDecideAll("accepted")}
            >
              Accept all
            </Button>
            <Button
              size="compact"
              variant="quiet"
              className={headerButton}
              onClick={() => onDecideAll("rejected")}
            >
              Decline all
            </Button>
          </span>
        )}
        <QuietToggle
          label="Show"
          value={props.mode}
          onValueChange={props.onModeChange}
          options={modes}
          className="ml-1"
        />
      </ChatCardActions>
    </ChatCardHeader>
  )
}

function StaleNotice({ onReviewAgain }: { onReviewAgain?: () => void }) {
  return (
    <div className="flex items-center gap-2 bg-status-warning/8 py-2 pr-1.5 pl-3 text-[13px] leading-[18px] text-status-warning-text">
      <IconAlertTriangle
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 shrink-0"
      />
      <span className="min-w-0">{STALE_TEXT}</span>
      <Button
        size="compact"
        variant="raised"
        className="ml-auto"
        onClick={onReviewAgain}
      >
        Review again
      </Button>
    </div>
  )
}

type FinishProps = {
  text: string
  onApply?: (text: string) => unknown
  appliedAt?: DateInput
  applyRef: React.RefObject<HTMLButtonElement | null>
  announce: (text: string) => void
}

/* When the app marks the text as applied, the button disappears: focus goes to Copy, if it was left loose. */
function Finish({ text, onApply, appliedAt, applyRef, announce }: FinishProps) {
  const copyRef = React.useRef<HTMLButtonElement>(null)
  const { copy, state, announcer } = useCopy({
    text,
    announcement: "Text copied",
  })
  const applied = appliedAt !== undefined
  useChange(applied, (now) => {
    if (!now) return
    announce("Applied to the post.")
    if (document.activeElement === document.body) copyRef.current?.focus()
  })
  const copied = state === "copied"
  return (
    <ChatCardFooter variant="inline" className="justify-end">
      {applied && (
        <span className="mr-auto inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <IconCircleCheck
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 text-status-success-text"
          />
          <span>
            Applied to the post at{" "}
            <ChatTime date={appliedAt} className="text-[13px] text-inherit" />
          </span>
        </span>
      )}
      <Button
        ref={copyRef}
        size="sm"
        variant="raised"
        data-copy-state={state}
        onClick={copy}
      >
        {copied ? (
          <IconCheck aria-hidden="true" className="text-status-success-text" />
        ) : (
          <IconCopy aria-hidden="true" stroke={1.75} />
        )}
        {copied ? "Copied" : "Copy"}
      </Button>
      {announcer}
      {!applied && (
        <Button
          ref={applyRef}
          size="sm"
          pendingAnnouncement="Applying to the post"
          onClick={() => onApply?.(text)}
        >
          <span data-show="pending">
            <Spinner className="size-3" />
          </span>
          Apply to the post
        </Button>
      )}
    </ChatCardFooter>
  )
}

export { Finish, ReviewHeader, STALE_TEXT, StaleNotice }
