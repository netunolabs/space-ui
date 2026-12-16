"use client"

import {
  IconAlertCircle,
  IconClock,
  IconCornerDownRight,
  IconPencil,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { ShineText } from "./activity-motion"
import { AnnouncerContext, useAnnouncer } from "./announcer"
import {
  useChange,
  useDelayed,
  useMergedRef,
  useRetryFocus,
} from "./chat-hooks"
import { textLink } from "./chat-prose"
import { CopyAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { LongMessage } from "./long-message"
import { copyCleanText } from "./mention-pill"
import {
  MessageAction,
  MessageActions,
  type MessageActionsProps,
  MessageMoreMenu,
  type MessageMoreMenuProps,
} from "./message-actions"

type WorkStatus = "sent" | "joining" | "rejected"

type Delivery = "sent" | "sending" | "failed" | "queued"

const smallIcon = "size-3 [&>svg]:size-3"

const workLabels: Record<WorkStatus, string> = {
  sent: "Sent during the work",
  joining: "Joining the work…",
  rejected: "Didn't join the work",
}

/* The row is the region itself: the change from "Joining the work…" to "Didn't join" is announced. */
function WorkLabel({ status }: { status: WorkStatus }) {
  return (
    <span
      data-slot="user-message-work"
      data-clipboard-ignore=""
      data-status={status}
      aria-live="polite"
      className={cn(
        "mb-1 inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground",
        status === "rejected" && "text-status-danger-text",
      )}
    >
      <IconBox
        icon={IconCornerDownRight}
        tone={status === "joining" ? "faint" : "inherit"}
        className={smallIcon}
      />
      <ShineText active={status === "joining"}>{workLabels[status]}</ShineText>
    </span>
  )
}

function DeliveryNote({
  delivery,
  onRetrySend,
  retryRef,
}: {
  delivery: Delivery
  onRetrySend?: () => void
  retryRef: React.Ref<HTMLButtonElement>
}) {
  if (delivery === "failed")
    return (
      <p className="mt-1 flex items-center gap-1 text-xs text-status-danger-text">
        <IconBox icon={IconAlertCircle} tone="inherit" className={smallIcon} />
        Not sent ·
        <button
          ref={retryRef}
          type="button"
          onClick={onRetrySend}
          className={cn(
            textLink,
            "font-medium text-current decoration-current/35",
          )}
        >
          Try again
        </button>
      </p>
    )
  if (delivery === "queued")
    return (
      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
        <IconBox icon={IconClock} tone="inherit" className={smallIcon} />
        Queued · goes out when the connection is back
      </p>
    )
  return null
}

/* When the editor closes, focus returns to "Edit" if it has nowhere to go (the editor left the DOM). */
function useFocusAfterEdit(row: HTMLElement | null, editing: boolean) {
  useChange(editing, (open) => {
    const active = document.activeElement
    const lost = !active || active === document.body || row?.contains(active)
    if (!open && lost)
      row?.querySelector<HTMLElement>("[data-action=edit]")?.focus()
  })
}

function focusableUntilBlur(element: HTMLElement | null) {
  if (element && !element.hasAttribute("tabindex")) {
    element.tabIndex = -1
    const restore = () => element.removeAttribute("tabindex")
    element.addEventListener("blur", restore, { once: true })
  }
  return element
}

/* "Try again" goes away on resend: focus stays on the message and returns to the button if it fails again. */
function useFocusAfterRetry(
  row: HTMLElement | null,
  delivery: Delivery,
  onRetrySend?: () => void,
) {
  const retryRef = React.useRef<HTMLButtonElement>(null)
  const arm = useRetryFocus(delivery, {
    container: { current: row },
    target: (now) =>
      now === "failed" ? retryRef.current : focusableUntilBlur(row),
    settled: (now) => now !== "sending",
  })
  const onRetry =
    onRetrySend &&
    (() => {
      arm()
      onRetrySend()
    })
  return { retryRef, onRetry }
}

/* The optimistic send only fades after 1 s: a fast one doesn't flicker. */
const SLOW_SEND_MS = 1000

const bubble =
  "rounded-xl border bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px] font-normal whitespace-pre-wrap text-foreground [overflow-wrap:anywhere] transition-opacity duration-150 reduced-motion:transition-none"

type UserMessageProps = Omit<React.ComponentProps<"article">, "children"> & {
  /** The text as it was sent. */
  text?: string
  /** The rich content of the bubble, such as mention pills. Without it, the bubble shows `text`. */
  children?: React.ReactNode
  attachments?: React.ReactNode
  /** Sent while the agent works: the line above the bubble says whether it joined the work. */
  workStatus?: WorkStatus
  delivery?: Delivery
  onRetrySend?: () => void
  /** The action bar, such as `<UserMessageActions />`. It only shows once sent; until then its space is kept. */
  actions?: React.ReactNode
  /** The version switcher of an edited message, above the bubble. */
  versions?: React.ReactNode
  /** Replaces the bubble and the bar with the `editor` (the `<MessageEditor />`). */
  editing?: boolean
  editor?: React.ReactNode
  /** The level of the "You said" heading in the app page's outline; defaults to 4. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

function UserMessage({
  text,
  children,
  attachments,
  headingLevel = 4,
  workStatus,
  delivery = "sent",
  onRetrySend,
  actions,
  versions,
  editing = false,
  editor,
  className,
  ref,
  onCopy,
  ...props
}: UserMessageProps) {
  const [row, setRow] = React.useState<HTMLElement | null>(null)
  const rowRef = useMergedRef(setRow, ref)
  const slow = useDelayed(delivery === "sending", SLOW_SEND_MS)
  /* The editor leaves the DOM on resend: it announces success through the message's region, which stays. */
  const { announce, region } = useAnnouncer("user-message-announcer")
  useFocusAfterEdit(row, editing)
  const retry = useFocusAfterRetry(row, delivery, onRetrySend)
  const content = children ?? text
  const faded = slow || delivery === "queued"
  const Heading = `h${headingLevel}` as const
  return (
    <article
      ref={rowRef}
      data-slot="user-message"
      data-delivery={delivery}
      className={cn("@container flex w-full flex-col outline-none", className)}
      onCopy={(event) => {
        copyCleanText(event)
        onCopy?.(event)
      }}
      {...props}
    >
      <Heading className="sr-only">You said</Heading>
      {editing ? (
        <AnnouncerContext value={announce}>{editor}</AnnouncerContext>
      ) : (
        <div className="group/message ml-auto flex w-fit max-w-[75%] min-w-0 flex-col items-end @max-[30rem]:max-w-full">
          {versions && (
            <div
              data-clipboard-ignore=""
              className="mb-1 flex *:data-[slot=version-switcher]:mr-0"
            >
              {versions}
            </div>
          )}
          {workStatus && <WorkLabel status={workStatus} />}
          <LongMessage
            side="end"
            bodyClassName={cn(bubble, faded && "opacity-60")}
          >
            {content || (
              <span className="text-muted-foreground">
                You sent attachments
              </span>
            )}
          </LongMessage>
          {attachments && (
            <div className="mt-2 flex flex-wrap justify-end gap-2 *:data-[slot=message-attachments]:mt-0">
              {attachments}
            </div>
          )}
          <div aria-live="polite" data-clipboard-ignore="">
            {slow && <span className="sr-only">Sending</span>}
            <DeliveryNote
              delivery={delivery}
              onRetrySend={retry.onRetry}
              retryRef={retry.retryRef}
            />
          </div>
          {delivery === "sent"
            ? actions
            : actions && <div aria-hidden="true" className="mt-1 h-6" />}
        </div>
      )}
      {region}
    </article>
  )
}

type UserMessageActionsProps = Omit<MessageActionsProps, "side" | "children"> &
  Pick<MessageMoreMenuProps, "link" | "onQuote" | "plainText"> & {
    /** What "Copy" takes. */
    text: string | (() => string)
    onEdit?: () => void
    /** Locks "Edit" with the reason: "After this message the agent published a post". */
    editDisabledReason?: string
  }

/* The order of the person's bar: time, copy, edit and more, aligned to the right. */
function UserMessageActions({
  text,
  onEdit,
  editDisabledReason,
  link,
  onQuote,
  plainText,
  time,
  now,
  timeZone,
  ...props
}: UserMessageActionsProps) {
  return (
    <MessageActions
      side="end"
      time={time}
      now={now}
      timeZone={timeZone}
      {...props}
    >
      <CopyAction size="xs" side="bottom" text={text} />
      {(onEdit || editDisabledReason !== undefined) && (
        <MessageAction
          label="Edit"
          icon={IconPencil}
          data-action="edit"
          disabledReason={editDisabledReason}
          onClick={onEdit}
        />
      )}
      <MessageMoreMenu
        side="end"
        link={link}
        onQuote={onQuote}
        plainText={plainText}
        time={time}
        now={now}
        timeZone={timeZone}
      />
    </MessageActions>
  )
}

export type { Delivery, UserMessageActionsProps, UserMessageProps, WorkStatus }
export { UserMessage, UserMessageActions }
