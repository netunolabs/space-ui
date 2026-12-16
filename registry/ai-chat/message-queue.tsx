"use client"

import { IconChevronDown } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import {
  useChange,
  useControllableState,
  useHydrated,
  useMediaQuery,
} from "./chat-hooks"
import { useNow } from "./chat-time"
import { useScrollEdges } from "./message-queue.edges"
import { QueueOrder } from "./message-queue.reorder"
import {
  type QueueActions,
  type QueuedMessage,
  QueueRow,
} from "./message-queue.row"

type MessageQueueProps = QueueActions & {
  messages: QueuedMessage[]
  /** Who is working now, as in "Goes out when Paid media finishes". */
  agentName?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  editingId?: string | null
  defaultEditingId?: string | null
  onEditingIdChange?: (id: string | null) => void
  /** The new order, as ids, after a dragged message is dropped. */
  onReorder?: (ids: string[]) => void
  onEdit?: (message: QueuedMessage, text: string) => void
  /** Where focus goes when the last message leaves the queue: the composer field. */
  finalFocus?: () => HTMLElement | null | undefined
  /** The clock for scheduled messages; without it, the queue follows the time every 30 s. */
  now?: DateInput
  /** Phone: each row's actions sit behind the "Actions" button. Turns on by itself with a coarse pointer. */
  touch?: boolean
  className?: string
}

/* The count flashes inverted for 1.2 s when a message joins the queue; another arrival restarts the timer. */
function useArrivalFlash(count: number) {
  const [arrival, setArrival] = React.useState(0)
  useChange(count, (next, previous) => {
    if (next > previous) setArrival((n) => n + 1)
  })
  React.useEffect(() => {
    if (arrival === 0) return
    const timer = window.setTimeout(() => setArrival(0), 1200)
    return () => window.clearTimeout(timer)
  }, [arrival])
  return arrival > 0
}

type Departure = { id: string; order: string[]; action: string }

const DEPARTURE_MS = 3000

const busy = (message?: QueuedMessage) =>
  !message || message.status === "sending"

/* Only returns focus that was lost with the row or is still in the queue: whoever moved to the field stays there. */
function focusIsFree(section: HTMLElement | null) {
  const active = document.activeElement
  return !active || active === document.body || !!section?.contains(active)
}

function neighbourTarget(
  leaving: Departure,
  byId: Map<string, QueuedMessage>,
  section: HTMLElement | null,
) {
  const at = leaving.order.indexOf(leaving.id)
  const after = leaving.order.slice(at + 1)
  const before = leaving.order.slice(0, at).reverse()
  const next = [...after, ...before].find((id) => !busy(byId.get(id)))
  const row = next
    ? section?.querySelector(`[data-message-id="${CSS.escape(next)}"]`)
    : null
  return (
    row?.querySelector<HTMLElement>(`[data-action="${leaving.action}"]`) ??
    row?.querySelector<HTMLElement>('[data-action="more"]') ??
    row?.querySelector<HTMLElement>("button")
  )
}

/* Deleting or sending removes the row's buttons: focus goes to the same action in the neighbor, or to the header. */
function useDepartureFocus(
  messages: QueuedMessage[],
  finalFocus: MessageQueueProps["finalFocus"],
) {
  const section = React.useRef<HTMLElement>(null)
  const header = React.useRef<HTMLButtonElement>(null)
  const pending = React.useRef<Departure | null>(null)
  const expiry = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(expiry.current), [])
  React.useEffect(() => {
    const leaving = pending.current
    if (!leaving) return
    const byId = new Map(messages.map((message) => [message.id, message]))
    if (!busy(byId.get(leaving.id))) return
    pending.current = null
    window.clearTimeout(expiry.current)
    if (!focusIsFree(section.current)) return
    const target =
      messages.length === 0
        ? finalFocus?.()
        : (neighbourTarget(leaving, byId, section.current) ?? header.current)
    target?.focus()
  }, [messages, finalFocus])
  /* A send waiting on the server or a canceled deletion does not leave the exit armed forever. */
  const depart = (message: QueuedMessage, action: string) => {
    pending.current = {
      id: message.id,
      order: messages.map((item) => item.id),
      action,
    }
    window.clearTimeout(expiry.current)
    expiry.current = window.setTimeout(() => {
      pending.current = null
    }, DEPARTURE_MS)
  }
  return { section, header, depart }
}

function CountPill({ count, flash }: { count: number; flash: boolean }) {
  return (
    <span
      data-flash={flash || undefined}
      className="inline-block h-4 min-w-4 overflow-hidden rounded-full bg-surface-recessed px-1 text-center text-[0.6875rem] leading-4 font-normal text-faint-foreground tabular-nums transition-colors duration-300 data-flash:bg-foreground data-flash:text-background reduced-motion:transition-none"
    >
      <span
        key={count}
        className="inline-block transition-transform duration-280 ease-[cubic-bezier(0.16,1,0.3,1)] starting:translate-y-full reduced-motion:transition-none"
      >
        {count}
      </span>
    </span>
  )
}

function QueueHeader({
  count,
  ref,
}: {
  count: number
  ref: React.Ref<HTMLButtonElement>
}) {
  const flash = useArrivalFlash(count)
  return (
    <CollapsibleTrigger
      ref={ref}
      className="group/queue flex min-h-8 w-full items-center gap-1.5 rounded-t-xl pr-1.5 pl-3 text-left text-[0.8125rem] font-medium outline-ring hover:bg-background/80 focus-visible:-outline-offset-2 focus-visible:outline-2"
    >
      Queue
      <CountPill count={count} flash={flash} />
      <span className="sr-only">{count === 1 ? "message" : "messages"}</span>
      <span className="ml-auto grid size-6 place-items-center">
        <IconChevronDown
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5 rotate-180 text-faint-foreground opacity-0 transition duration-150 group-hover/queue:opacity-100 group-focus-visible/queue:opacity-100 group-aria-expanded/queue:rotate-0 pointer-coarse:opacity-100 reduced-motion:transition-none"
        />
      </span>
    </CollapsibleTrigger>
  )
}

/* The 24px masks only show on the side where a message is hidden. */
function ScrollBox({ children }: { children: React.ReactNode }) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const edges = useScrollEdges(box)
  return (
    <div
      ref={setBox}
      data-fade-top={edges.top || undefined}
      data-fade-bottom={edges.bottom || undefined}
      className={cn(
        "max-h-[clamp(12.5rem,30vh,22.5rem)] overflow-y-auto border-t border-border-subtle",
        fades,
      )}
    >
      {children}
    </div>
  )
}

type Notify = {
  depart: (message: QueuedMessage, action: string) => void
  announce: (text: string) => void
}

function announcedActions(
  { onSendNow, onDelete, onReschedule }: QueueActions,
  { depart, announce }: Notify,
): QueueActions {
  return {
    onReschedule,
    onSendNow:
      onSendNow &&
      ((message) => {
        depart(message, "send")
        announce(`Sending: ${message.text}`)
        onSendNow(message)
      }),
    onDelete:
      onDelete &&
      ((message) => {
        depart(message, "delete")
        announce("Message deleted from the queue")
        onDelete(message)
      }),
  }
}

function MoveHint({ id }: { id: string }) {
  return (
    <p id={id} className="sr-only">
      Space picks up the message, the arrow keys move it, Space drops it and Esc
      cancels.
    </p>
  )
}

/* On the server and during hydration there is no clock: the time to the scheduled one only shows after mount. */
function useQueueClock(now?: DateInput) {
  const clock = useNow(30_000, now === undefined)
  const hydrated = useHydrated()
  return now ?? (hydrated ? clock : undefined)
}

const fades =
  "[--fade-b:0px] [--fade-t:0px] data-fade-bottom:[--fade-b:1.5rem] data-fade-top:[--fade-t:1.5rem] [mask-image:linear-gradient(to_bottom,transparent,var(--foreground)_var(--fade-t),var(--foreground)_calc(100%-var(--fade-b)),transparent)]"

function MessageQueue({
  messages,
  agentName,
  open,
  defaultOpen = false,
  onOpenChange,
  editingId,
  defaultEditingId = null,
  onEditingIdChange,
  onReorder,
  onEdit,
  finalFocus,
  now,
  touch,
  className,
  onSendNow,
  onDelete,
  onReschedule,
}: MessageQueueProps) {
  const coarse = useMediaQuery("(pointer: coarse)")
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [editing, setEditing] = useControllableState({
    value: editingId,
    defaultValue: defaultEditingId,
    onChange: onEditingIdChange,
  })
  const clock = useQueueClock(now)
  const hintId = React.useId()
  const { announce, region } = useAnnouncer()
  const { section, header, depart } = useDepartureFocus(messages, finalFocus)
  const byId = new Map(messages.map((message) => [message.id, message]))
  const labels = Object.fromEntries(messages.map((m) => [m.id, m.text]))
  const actions = announcedActions(
    { onSendNow, onDelete, onReschedule },
    { depart, announce },
  )
  return (
    <>
      {region}
      {messages.length > 0 && (
        <section
          ref={section}
          aria-label="Message queue"
          data-slot="message-queue"
          className={cn(
            "mx-3 -mb-5 rounded-t-xl border border-b-0 border-border bg-surface-raised pb-5",
            className,
          )}
        >
          <Collapsible open={isOpen} onOpenChange={(next) => setOpen(next)}>
            <QueueHeader ref={header} count={messages.length} />
            <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 reduced-motion:transition-none">
              <MoveHint id={hintId} />
              <ScrollBox>
                <QueueOrder
                  value={messages.map((message) => message.id)}
                  onValueChange={(ids) => onReorder?.(ids)}
                  labels={labels}
                >
                  {({ order }) =>
                    order.map((id) => {
                      const message = byId.get(id)
                      if (!message) return null
                      return (
                        <QueueRow
                          key={id}
                          message={message}
                          agentName={agentName}
                          now={clock}
                          hintId={hintId}
                          editing={editing === id}
                          editable={!!onEdit}
                          movable={!!onReorder}
                          touch={touch || coarse}
                          onEditingChange={(next) =>
                            setEditing(next ? id : null)
                          }
                          onSave={(text) => {
                            onEdit?.(message, text)
                            setEditing(null)
                          }}
                          {...actions}
                        />
                      )
                    })
                  }
                </QueueOrder>
              </ScrollBox>
            </CollapsiblePanel>
          </Collapsible>
        </section>
      )}
    </>
  )
}

export type { QueueActions, QueuedMessage } from "./message-queue.row"
export type { MessageQueueProps }
export { MessageQueue }
