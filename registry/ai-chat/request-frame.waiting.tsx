"use client"

import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { ChatCardFooter } from "./chat-card"
import type { DateInput } from "./chat-format"
import { ChatTime } from "./chat-time"
import { PersonAvatar } from "./person-avatar"
import { RequestButton } from "./request-frame"
import { requestFrameText } from "./request-frame.text"

type Words = typeof requestFrameText.defaults

type RequestWaiting = {
  /** Who will approve, as the initials in the header. */
  name: string
  /** What the header calls them: "Ana", "the client". By default, the first name. */
  shortName?: string
  sentAt: DateInput
  /** Now, for "sent 2 h ago"; without it, the text moves every minute. */
  now?: DateInput
}

type RequestWaitingProps = {
  /** Who decides, with `status="waiting"`: "Waiting for Carla · sent now". Without it, the header says "Waiting for approval". */
  waitingFor?: RequestWaiting
  onRemind?: () => void
  reminded?: boolean
  onCancelRequest?: () => void
}

const shortNameOf = (waiting?: RequestWaiting) =>
  waiting?.shortName?.trim() || waiting?.name.trim().split(/\s+/)[0]

function waitingHead(waiting: RequestWaiting | undefined, words: Words) {
  if (!waiting) return { label: words.waiting }
  const who = shortNameOf(waiting)
  return {
    label: who ? words.waitingFor(who) : words.waiting,
    meta: (
      <>
        {words.sent}{" "}
        <ChatTime
          date={waiting.sentAt}
          format="relative"
          now={waiting.now}
          className="text-sm text-muted-foreground"
        />
      </>
    ),
    leading: waiting.name.trim() ? (
      <PersonAvatar name={waiting.name} size={16} />
    ) : undefined,
  }
}

function reminderAnnouncement(
  waiting: RequestWaiting | undefined,
  reminded: boolean | undefined,
  words: Words,
) {
  if (!reminded) return undefined
  return words.remindedNews(shortNameOf(waiting))
}

type WaitingActionsProps = {
  reminded?: boolean
  onRemind?: () => void
  onCancelRequest?: () => void
  ref?: React.Ref<HTMLDivElement>
}

function WaitingActions({
  reminded,
  onRemind,
  onCancelRequest,
  ref,
}: WaitingActionsProps) {
  const words = useKitText(requestFrameText)
  return (
    <ChatCardFooter ref={ref} variant="inline">
      <RequestButton look="ghost" disabled={reminded} onClick={onRemind}>
        {reminded ? words.reminded : words.remind}
      </RequestButton>
      <RequestButton look="ghost" onClick={onCancelRequest}>
        {words.cancel}
      </RequestButton>
    </ChatCardFooter>
  )
}

const BANNER = "[data-slot=request-banner]"
const TOGGLE = "[data-slot=request-banner-toggle]"

/* Asking someone else or canceling swaps the buttons while one of them, or the open ⋯, has the focus: it moves to the header. */
function useStepFocus() {
  const moved = React.useRef(false)
  return React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    if (moved.current) {
      moved.current = false
      node.closest(BANNER)?.querySelector<HTMLElement>(TOGGLE)?.focus()
    }
    return () => {
      const inside = node.contains(document.activeElement)
      if (!inside && !node.querySelector("[aria-expanded=true]")) return
      moved.current = true
      queueMicrotask(() => {
        moved.current = false
      })
    }
  }, [])
}

export type { RequestWaiting, RequestWaitingProps, WaitingActionsProps }
export { reminderAnnouncement, useStepFocus, WaitingActions, waitingHead }
