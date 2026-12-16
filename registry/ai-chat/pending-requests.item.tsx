"use client"

import {
  type Icon,
  IconAlertCircle,
  IconHeadset,
  IconPencil,
  IconRefresh,
  IconSend,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { type AgentHue, agentHueStyle } from "./agent-avatar"
import type { DateInput } from "./chat-format"
import { ChatTime } from "./chat-time"
import {
  itemLabel,
  type ReplyAction,
  type ReplyCommand,
  type ReplyItem,
  StatusLine,
  statusOf,
  statusText,
} from "./pending-requests.status"
import { RequestButton } from "./request-frame"

const tag =
  "h-5 shrink-0 rounded-md bg-surface-recessed px-1.5 text-[11px] leading-5 whitespace-nowrap"

type ActionDef = { action: ReplyCommand; label: string; icon?: Icon }

function statusActions(item: ReplyItem): ActionDef[] {
  const direct = item.platform.directLabel
  if (item.status === "failed")
    return [
      { action: "retry", label: "Try again", icon: IconRefresh },
      ...(direct ? [{ action: "direct", label: direct } as const] : []),
      { action: "discard", label: "Discard" },
    ]
  if (item.reply === undefined)
    return [
      {
        action: "forward",
        label: "Hand over to support",
        icon: IconHeadset,
      },
      { action: "edit", label: "Write a reply", icon: IconPencil },
      { action: "skip", label: "Skip" },
    ]
  return [
    { action: "send", label: "Send", icon: IconSend },
    { action: "edit", label: "Edit", icon: IconPencil },
    { action: "skip", label: "Skip" },
    { action: "hide", label: "Hide" },
    { action: "forward", label: "Hand over to support" },
  ]
}

function actionsOf(item: ReplyItem) {
  const all = statusActions(item)
  const only = item.actions
  return only ? all.filter((def) => only.includes(def.action)) : all
}

type EditorProps = {
  item: ReplyItem
  onSave: (reply: string) => void
  onCancel: () => void
}

function ReplyEditor({ item, onSave, onCancel }: EditorProps) {
  const [draft, setDraft] = React.useState(item.reply ?? "")
  const ref = React.useRef<HTMLTextAreaElement>(null)
  React.useEffect(() => ref.current?.focus(), [])
  const writing = item.reply === undefined
  return (
    <div className="grid gap-2">
      <Textarea
        ref={ref}
        value={draft}
        onValueChange={setDraft}
        aria-label={`${writing ? "Write" : "Edit"} reply to ${item.author}`}
        placeholder={writing ? "Write your answer…" : undefined}
        autoResize
        className="min-h-16 resize-none rounded-[10px] bg-background leading-5 md:text-sm"
        onKeyDown={(event) => {
          if (event.key !== "Escape") return
          event.preventDefault()
          event.stopPropagation()
          onCancel()
        }}
      />
      <div className="flex gap-2">
        <RequestButton
          look="primary"
          disabled={!draft.trim()}
          focusableWhenDisabled={false}
          onClick={() => onSave(draft.trim())}
        >
          Save
        </RequestButton>
        <RequestButton look="ghost" onClick={onCancel}>
          Cancel
        </RequestButton>
      </div>
    </div>
  )
}

function ItemHeader({ item, now }: { item: ReplyItem; now?: DateInput }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] leading-[18px]">
      <item.platform.icon
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 shrink-0 text-icon"
      />
      <span className="sr-only">{item.platform.name}</span>
      <span className="max-w-full shrink-0 truncate font-medium">
        {item.author}
      </span>
      <ChatTime date={item.postedAt} format="relative" now={now} />
      <span
        className={cn(
          tag,
          item.intentTone === "negative"
            ? "text-status-danger-text"
            : "text-muted-foreground",
        )}
      >
        {item.intent}
      </span>
      {item.reply === undefined && (
        <span className={cn(tag, "text-status-warning-text")}>
          Needs a person
        </span>
      )}
    </div>
  )
}

type ItemProps = {
  item: ReplyItem
  editing: boolean
  view: {
    now?: DateInput
    agentHue: AgentHue
    sensitiveHint?: string
  }
  handlers: {
    register: (id: string, node: HTMLElement | null) => void
    onEdit: (id: string, open: boolean) => void
    onAction: (action: ReplyAction, item: ReplyItem) => unknown
    onSave: (item: ReplyItem, reply: string) => void
  }
}

/* A comment with its suggested reply; the status replaces the actions with a line about what happened. */
function PendingRequest({ item, editing, view, handlers }: ItemProps) {
  const status = statusOf(item)
  const open = status === "suggested" || status === "failed"
  const showReply =
    item.reply !== undefined && !editing && status !== "forwarded"
  const act = (action: ReplyCommand) =>
    action === "edit"
      ? handlers.onEdit(item.id, true)
      : handlers.onAction(action, item)
  const skipped = status === "skipped"
  return (
    <article
      ref={(node) => handlers.register(item.id, node)}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the item is the queue's keyboard stop (J, K, E, S and Enter), as in a feed
      tabIndex={0}
      aria-label={itemLabel(item)}
      data-slot="pending-request"
      data-status={status}
      data-editing={editing || undefined}
      className="grid min-w-0 gap-1.5 p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <ItemHeader item={item} now={view.now} />
      <p
        className={cn(
          "line-clamp-2",
          skipped ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {item.comment}
      </p>
      {showReply && (
        <p
          data-slot="pending-request-reply"
          style={agentHueStyle(view.agentHue)}
          className={cn(
            "border-l-2 pl-2.5 leading-5",
            skipped
              ? "border-(--agent)/55 text-muted-foreground"
              : "border-(--agent) text-foreground",
          )}
        >
          {item.reply}
        </p>
      )}
      {item.reply === undefined && open && !editing && view.sensitiveHint && (
        <p className="text-[13px] leading-[18px] text-muted-foreground">
          {view.sensitiveHint}
        </p>
      )}
      {status === "failed" && (
        <p
          role="status"
          className="flex items-center gap-1.5 text-[13px] leading-[18px] text-status-danger-text"
        >
          <IconAlertCircle
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 shrink-0"
          />
          {statusText(item)}
        </p>
      )}
      {editing && (
        <ReplyEditor
          item={item}
          onSave={(reply) => handlers.onSave(item, reply)}
          onCancel={() => handlers.onEdit(item.id, false)}
        />
      )}
      {open && !editing && (
        <div className="-ml-2 flex flex-wrap gap-0.5">
          {actionsOf(item).map(({ action, label, icon: Glyph }) => (
            <Button
              key={action}
              variant="quiet"
              size="compact"
              data-action={action}
              className="px-2 text-sm has-[>svg]:px-2"
              onClick={() => act(action)}
            >
              {Glyph && <Glyph aria-hidden="true" stroke={1.75} />}
              {label}
            </Button>
          ))}
        </div>
      )}
      {!open && <StatusLine item={item} onUndo={() => act("undo")} />}
    </article>
  )
}

export { actionsOf, PendingRequest }
