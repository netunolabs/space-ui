"use client"

import {
  type Icon,
  IconCircleCheck,
  IconEyeOff,
  IconHeadset,
  IconPlayerSkipForward,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { type DateInput, formatCount } from "./chat-format"
import { textLink } from "./chat-prose"
import { ChatTime } from "./chat-time"

type ReplyStatus =
  | "suggested"
  | "queued"
  | "sent"
  | "skipped"
  | "hidden"
  | "forwarded"
  | "failed"

type ReplyAction =
  | "send"
  | "skip"
  | "hide"
  | "forward"
  | "undo"
  | "retry"
  | "direct"
  | "discard"

type ReplyCommand = ReplyAction | "edit"

type ReplyPlatform = {
  name: string
  icon: Icon
  /** The action that moves the conversation to a private message, such as "Send a DM"; without it, the action is gone. */
  directLabel?: string
}

type ReplyItem = {
  id: string
  platform: ReplyPlatform
  /** Who commented, with the at sign: "@mari.souza". */
  author: string
  postedAt: DateInput
  /** The intent the agent read: "price question", "complaint". */
  intent: string
  /** `negative` paints the tag red. */
  intentTone?: "neutral" | "negative"
  comment: string
  /** The suggested reply. Without it, the item is sensitive and needs someone from the team. */
  reply?: string
  status?: ReplyStatus
  sentAt?: DateInput
  /** Where to see the published reply. */
  href?: string
  /** The status detail: who in support was notified, why it failed. */
  note?: string
  /** Only these actions show, as with an autonomy that cannot send; without a value, all the status has. */
  actions?: ReplyCommand[]
}

const spoken: Record<ReplyStatus, string | undefined> = {
  suggested: undefined,
  queued: "queued to send",
  sent: "replied",
  skipped: "skipped",
  hidden: "will be hidden",
  forwarded: "handed over",
  failed: "failed to send",
}

const batchSpoken: Record<ReplyStatus, [string, string]> = {
  suggested: [
    "comment went back to the queue",
    "comments went back to the queue",
  ],
  queued: ["reply queued to send", "replies queued to send"],
  sent: ["reply sent", "replies sent"],
  skipped: ["comment skipped", "comments skipped"],
  hidden: ["comment will be hidden", "comments will be hidden"],
  forwarded: ["comment handed over", "comments handed over"],
  failed: ["reply was not sent", "replies were not sent"],
}

const statusOf = (item: ReplyItem) => item.status ?? "suggested"

const statusText = (item: ReplyItem) =>
  ({
    queued: "Queued to send",
    skipped: "Skipped, no reply",
    hidden: "Will be hidden when the queue is sent",
    forwarded: item.note
      ? `Handed over to support: ${item.note}`
      : "Handed over to support",
    sent: "Replied",
    failed: `Couldn't send${item.note ? `: ${item.note}` : ""}`,
    suggested: "",
  })[statusOf(item)]

const statusIcon: Partial<Record<ReplyStatus, Icon>> = {
  queued: IconCircleCheck,
  sent: IconCircleCheck,
  skipped: IconPlayerSkipForward,
  hidden: IconEyeOff,
  forwarded: IconHeadset,
}

const itemLabel = (item: ReplyItem) =>
  [
    item.author,
    item.intent,
    item.reply === undefined && "needs a person",
    spoken[statusOf(item)],
  ]
    .filter(Boolean)
    .join(", ")

function batchText(changed: ReplyItem[]) {
  const counts = new Map<ReplyStatus, number>()
  for (const item of changed)
    counts.set(statusOf(item), (counts.get(statusOf(item)) ?? 0) + 1)
  const parts = [...counts].map(([status, count]) =>
    formatCount(count, ...batchSpoken[status]),
  )
  return `${parts.join(", ")}.`
}

function echoText(item: ReplyItem) {
  if (statusOf(item) === "suggested")
    return `${item.author} went back to the queue.`
  const text = statusText(item)
  return `${item.author}: ${text.charAt(0).toLowerCase()}${text.slice(1)}.`
}

type EchoOptions = {
  items: ReplyItem[]
  nodes: React.RefObject<Map<string, HTMLElement>>
  announce: (text: string) => void
  /** The item the person acted on last: only it can get the focus back. */
  touched: React.RefObject<string | null>
}

/* Speaks the new status the app gave; focus returns to the item only when an action on it caused the change. */
function useStatusEcho({ items, nodes, announce, touched }: EchoOptions) {
  const previous = React.useRef(items)
  React.useEffect(() => {
    const before = new Map(previous.current.map((item) => [item.id, item]))
    previous.current = items
    const changed = items.filter((item) => {
      const old = before.get(item.id)
      return old !== undefined && statusOf(old) !== statusOf(item)
    })
    const [one] = changed
    if (!one) return
    announce(changed.length > 1 ? batchText(changed) : echoText(one))
    if (changed.length > 1 || one.id !== touched.current) return
    touched.current = null
    const node = nodes.current.get(one.id)
    const active = document.activeElement
    if (node && (active === document.body || node.contains(active)))
      node.focus()
  })
}

type StatusProps = {
  item: ReplyItem
  onUndo: () => void
}

function StatusLine({ item, onUndo }: StatusProps) {
  const Glyph = statusIcon[statusOf(item)]
  const sent = item.status === "sent"
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[13px] leading-[18px] text-muted-foreground">
      {Glyph && (
        <Glyph
          aria-hidden="true"
          stroke={1.75}
          className={cn(
            "size-3.5 shrink-0",
            sent && "text-status-success-text",
          )}
        />
      )}
      <span>
        {statusText(item)}
        {sent && item.sentAt !== undefined && (
          <>
            {" at "}
            <ChatTime date={item.sentAt} className="text-[13px] text-inherit" />
          </>
        )}
      </span>
      {sent && item.href && (
        <a
          href={item.href}
          target="_blank"
          rel="noreferrer"
          className={cn(textLink, "ml-0.5 text-inherit hover:text-foreground")}
        >
          View on {item.platform.name}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {!sent && (
        <Button
          size="compact"
          variant="quiet"
          className="-my-0.5 px-1.5 font-normal"
          onClick={onUndo}
        >
          Undo
        </Button>
      )}
    </div>
  )
}

export type { ReplyAction, ReplyCommand, ReplyItem, ReplyPlatform, ReplyStatus }
export { itemLabel, StatusLine, statusOf, statusText, useStatusEcho }
