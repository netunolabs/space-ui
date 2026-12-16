import { useEffect, useRef, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  MobileApproval,
  type MobileApprovalAction,
  type MobileApprovalProps,
  type MobileApprovalStatus,
} from "@/components/ui/ai-chat/mobile-approval"

const now = "2026-12-10T14:32:00-03:00"

type PendingApproval = {
  id: string
  request: Pick<
    MobileApprovalProps,
    | "agentName"
    | "agentHue"
    | "requestedAt"
    | "summary"
    | "details"
    | "biometricHint"
  >
  outcomes: Partial<Record<MobileApprovalStatus, string>>
}

const pending: PendingApproval[] = [
  {
    id: "budget",
    request: {
      agentName: "Paid media",
      agentHue: "tide",
      requestedAt: now,
      summary:
        "Paid media wants to raise the budget of the Holiday 2026 campaign from $1,200 to $1,600 a day until Dec 24.",
      details: [
        { label: "Today", value: "$1,200/day" },
        { label: "Proposed", value: "$1,600/day" },
        { label: "Until", value: "Thu, Dec 24" },
        { label: "Over the period", value: "+$5,600" },
      ],
      biometricHint: "Above $1,000 a day, approval asks for your fingerprint.",
    },
    outcomes: {
      approved: "The Holiday 2026 budget goes to $1,600/day within 15 min.",
      rejected: "Paid media keeps $1,200/day and is told in the conversation.",
    },
  },
  {
    id: "carousel",
    request: {
      agentName: "Community manager",
      agentHue: "uranus",
      requestedAt: "2026-12-10T14:20:00-03:00",
      summary:
        "Community manager wants to publish the Holiday Kit carousel on Instagram @lumicosmetics today at 18:00.",
      details: [
        { label: "Account", value: "@lumicosmetics" },
        { label: "Format", value: "Carousel, 3 images" },
        { label: "When", value: "Thu, Dec 10, 18:00" },
      ],
    },
    outcomes: {
      approved: "The Holiday Kit carousel goes up on Instagram at 18:00.",
      rejected:
        "Nothing goes live. Community manager is told in the conversation.",
    },
  },
]

export default function MobileApprovalSheetDemo() {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [statuses, setStatuses] = useState<
    Record<string, MobileApprovalStatus>
  >({})
  const timers = useRef(new Map<string, number>())
  useEffect(() => {
    const all = timers.current
    return () => {
      for (const timer of all.values()) window.clearTimeout(timer)
    }
  }, [])
  const current = pending[index]
  const status = statuses[current.id] ?? "pending"
  const waiting = pending.filter(
    (item) =>
      item === current || (statuses[item.id] ?? "pending") === "pending",
  )
  const position = waiting.indexOf(current) + 1

  // One timer per request: the person can move to the next before the previous one answers.
  const settle = (next: MobileApprovalStatus) => {
    const { id } = current
    if (timers.current.has(id)) return undefined
    return new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        timers.current.delete(id)
        setStatuses((all) => ({ ...all, [id]: next }))
        resolve()
      }, 700)
      timers.current.set(id, timer)
    })
  }

  const onAction = (action: MobileApprovalAction) => {
    if (action === "approve") return settle("approved")
    if (action === "reject") return settle("rejected")
    if (action === "undo")
      setStatuses((all) => ({ ...all, [current.id]: "pending" }))
    if (action === "next")
      setIndex(pending.indexOf(waiting[position % waiting.length]))
    if (action === "previous") setIndex(pending.indexOf(waiting[position - 2]))
    if (action === "open-conversation" || action === "explain") setOpen(false)
    return undefined
  }

  return (
    <div className="w-full max-w-[360px] rounded-[28px] bg-surface-recessed p-3 ring-1 ring-border">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid w-full gap-1 rounded-2xl bg-background p-3 text-left text-sm shadow-popover outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <AgentAvatar hue="tide" size={16} />
          Orbit · Paid media
          <span className="ml-auto">now</span>
        </span>
        <span className="font-medium text-foreground">Approval needed</span>
        <span className="line-clamp-2 text-foreground">
          {pending[0].request.summary}
        </span>
      </button>
      <MobileApproval
        {...current.request}
        open={open}
        onOpenChange={setOpen}
        now={now}
        status={status}
        outcome={current.outcomes[status]}
        position={position}
        total={waiting.length}
        onAction={onAction}
        className="mx-auto max-w-md"
      />
    </div>
  )
}
