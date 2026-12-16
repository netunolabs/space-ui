"use client"

import {
  type Icon,
  IconArrowBackUp,
  IconBell,
  IconBellRinging,
  IconCircleCheck,
  IconCircleX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuTrigger,
} from "@/components/ui/menu"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { type DateInput, formatTime, toDate } from "./chat-format"
import { useControllableState, useHydrated, useMergedRef } from "./chat-hooks"
import { ChatProseLink, textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { type DetailItem, DetailList } from "./detail-box"
import { IconAction } from "./icon-action"
import type { IconBoxTone } from "./icon-box"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"
import { useKeepFocus } from "./work-row.helpers"

/* The receipt and task line: only the header truncates, the rest stays whole beside it. */
function ReceiptLine({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receipt-line"
      className={cn("flex min-h-7 min-w-0 items-center gap-2", className)}
      {...props}
    />
  )
}

function ReceiptMeta({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="receipt-meta"
      className={cn(
        "shrink-0 text-xs leading-5 whitespace-nowrap text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

type ReceiptLinkProps = React.ComponentProps<typeof ChatProseLink>

/* An http(s) link opens in a new tab with the icon, through the prose link. */
function ReceiptLink({ className, ...props }: ReceiptLinkProps) {
  return (
    <ChatProseLink
      data-slot="receipt-link"
      className={cn(
        textLink,
        "inline-flex shrink-0 items-center gap-0.5 text-sm leading-5 whitespace-nowrap transition-[text-decoration-color] reduced-motion:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/* 24px button at the end of the line: undo, delete, reconnect. */
function ReceiptAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="xs"
      data-slot="receipt-action"
      className={cn("ml-auto px-2 tabular-nums", className)}
      {...props}
    />
  )
}

/* Text-only button, 12px: "Try again"; with `stop`, "Cancel" and "Stop". */
type ReceiptTextButtonProps = React.ComponentProps<"button"> & {
  /** `stop` turns red and underlined on hover: Cancel, Stop. */
  intent?: "stop" | "plain"
}

function ReceiptTextButton({
  intent = "plain",
  className,
  ...props
}: ReceiptTextButtonProps) {
  return (
    <button
      type="button"
      data-slot="receipt-text-button"
      className={cn(
        "inline-flex h-6 shrink-0 items-center text-xs leading-5 font-normal text-muted-foreground outline-ring transition-colors duration-150 hover:duration-0 focus-visible:outline-2 reduced-motion:transition-none",
        intent === "stop"
          ? "rounded-xs underline-offset-3 hover:text-status-danger-text hover:underline"
          : "rounded-md px-1.5 hover:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

type NotifyChannel = { value: string; label: string }

type NotifyMenuOptions = {
  /** "in the app", "on the phone", "by email". */
  channels: NotifyChannel[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

type NotifyProps = {
  notify?: boolean
  defaultNotify?: boolean
  onNotifyChange?: (notify: boolean) => void
  notifyLabel?: string
  /** With channels, the bell opens a checkbox menu instead of toggling. */
  notifyMenu?: NotifyMenuOptions
}

function NotifyMenu({
  menu,
  label,
}: {
  menu: NotifyMenuOptions
  label: string
}) {
  const [chosen, setChosen] = useControllableState({
    value: menu.value,
    defaultValue: menu.defaultValue ?? [],
    onChange: menu.onValueChange,
  })
  const toggle = (channel: string, checked: boolean) =>
    setChosen((current) =>
      checked
        ? [...current, channel]
        : current.filter((value) => value !== channel),
    )
  return (
    <Menu>
      <MenuTrigger
        render={
          <IconAction
            size="xs"
            side="bottom"
            label={label}
            icon={chosen.length > 0 ? IconBellRinging : IconBell}
            iconClassName={cn(
              "size-3.5",
              chosen.length > 0 && "text-foreground",
            )}
            className="aria-expanded:bg-accent"
          />
        }
      />
      <MenuContent align="end" className="min-w-44">
        <MenuGroup>
          <MenuGroupLabel>Notify me</MenuGroupLabel>
          {menu.channels.map((channel) => (
            <MenuCheckboxItem
              key={channel.value}
              value={channel.value}
              checked={chosen.includes(channel.value)}
              onCheckedChange={(checked) => toggle(channel.value, checked)}
            >
              {channel.label}
            </MenuCheckboxItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}

/* The task bell: without channels, it toggles (aria-pressed); when on, only the icon changes, with no background. */
function NotifyBell({
  notify,
  defaultNotify = false,
  onNotifyChange,
  notifyLabel = "Notify me when it's ready",
  notifyMenu,
}: NotifyProps) {
  const [on, setOn] = useControllableState({
    value: notify,
    defaultValue: defaultNotify,
    onChange: onNotifyChange,
  })
  if (notifyMenu) return <NotifyMenu menu={notifyMenu} label={notifyLabel} />
  return (
    <IconAction
      size="xs"
      label={notifyLabel}
      icon={on ? IconBellRinging : IconBell}
      pressed={on}
      pressedStyle="icon"
      onPressedChange={setOn}
      iconClassName="size-3.5"
    />
  )
}

/* Minutes left to undo; zero without a deadline. Without `now`, server and hydration don't know the time: `undefined`. */
function useMinutesLeft(until?: DateInput, now?: DateInput) {
  const hydrated = useHydrated()
  const clock = useNow(5000, until !== undefined && now === undefined)
  if (until === undefined) return 0
  if (now === undefined && !hydrated) return undefined
  const reference = now === undefined ? clock : toDate(now).getTime()
  return Math.ceil((toDate(until).getTime() - reference) / 60_000)
}

type ActionReceiptStatus = "done" | "pending" | "failed" | "undone"

const marks: Record<
  Exclude<ActionReceiptStatus, "pending">,
  { icon: Icon; tone: IconBoxTone }
> = {
  done: { icon: IconCircleCheck, tone: "success" },
  failed: { icon: IconCircleX, tone: "danger" },
  undone: { icon: IconArrowBackUp, tone: "inherit" },
}

function ReceiptMark({ status }: { status: ActionReceiptStatus }) {
  if (status === "pending")
    return (
      <WorkRowIcon tone="inherit">
        <Spinner />
      </WorkRowIcon>
    )
  return <WorkRowIcon icon={marks[status].icon} tone={marks[status].tone} />
}

type ActionReceiptProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  status?: ActionReceiptStatus
  /** What left the app, in one sentence: "Published to Instagram at 18:02". */
  children: React.ReactNode
  /** The text for the `title` and the announcement when the sentence is not plain text. */
  title?: string
  link?: { href: string; label: string }
  /** "Approved by you", the reason of the failure, "waiting for Instagram to confirm". */
  meta?: React.ReactNode
  /** Until when it can be undone: the button counts the minutes and goes away at the end. */
  undoUntil?: DateInput
  onUndo?: () => void
  /** When it was undone: becomes "Undone at 10:15". */
  undoneAt?: DateInput
  now?: DateInput
  /** The opposite action when it can't be undone: "Delete post", "Reconnect account". */
  action?: { label: string; onClick: () => void }
  /** Before and after and the platform IDs, opened by the arrow. */
  details?: DetailItem[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Tells screen readers when it shows up and on every status change. */
  announce?: boolean
}

function noteOf({
  meta,
  status,
  undoneAt,
}: Pick<ActionReceiptProps, "meta" | "status" | "undoneAt">) {
  if (meta !== undefined) return meta
  if (status === "undone" && undoneAt !== undefined)
    return `Undone at ${formatTime(undoneAt)}`
  return undefined
}

type TrailingProps = Pick<ActionReceiptProps, "action"> & {
  undoLeft?: number
  onUndo?: () => void
  keep: React.RefCallback<HTMLElement>
}

/* The minutes left go in the name, spelled out; the button goes away when the deadline ends. */
function Trailing({ undoLeft, onUndo, action, keep }: TrailingProps) {
  if (undoLeft === undefined) return null
  if (undoLeft > 0 && onUndo) {
    const spoken = undoLeft === 1 ? "1 minute left" : `${undoLeft} minutes left`
    return (
      <ReceiptAction ref={keep} aria-label={`Undo, ${spoken}`} onClick={onUndo}>
        Undo ({undoLeft} min)
      </ReceiptAction>
    )
  }
  if (!action) return null
  return (
    <ReceiptAction ref={keep} onClick={action.onClick}>
      {action.label}
    </ReceiptAction>
  )
}

/* Never deletes. Undo runs right away, without confirmation: the app switches the receipt to `undone`. */
function ActionReceipt({
  status = "done",
  children,
  title,
  link,
  meta,
  undoUntil,
  onUndo,
  undoneAt,
  now,
  action,
  details,
  open,
  defaultOpen,
  onOpenChange,
  announce = false,
  className,
  ref,
  ...props
}: ActionReceiptProps) {
  const focus = useKeepFocus<HTMLDivElement>(status)
  const rootRef = useMergedRef(focus.ref, ref)
  const undoLeft = useMinutesLeft(
    status === "done" && onUndo ? undoUntil : undefined,
    now,
  )
  const { announce: say, region: announcer } = useAnnouncer()
  const undid = React.useRef(false)
  const text = title ?? (typeof children === "string" ? children : undefined)
  const note = noteOf({ meta, status, undoneAt })
  const spoken = [text, typeof note === "string" ? note : undefined]
    .filter(Boolean)
    .join(", ")
  /* `status` is in the dependencies: turning `undone` with the same text is announced too. */
  React.useEffect(() => {
    if (!announce && !undid.current) return
    undid.current = false
    say(spoken)
  }, [announce, spoken, say, status])
  const undo =
    onUndo &&
    (() => {
      undid.current = true
      focus.arm()
      onUndo()
    })
  const hasDetails = details !== undefined && details.length > 0
  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="action-receipt"
      data-status={status}
      className={cn("@container min-w-0 outline-none", className)}
      {...props}
    >
      <WorkRowRoot
        status={status === "failed" ? "error" : "done"}
        tone="strong"
        collapsible={hasDetails}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <ReceiptLine>
          <WorkRowHeader>
            <ReceiptMark status={status} />
            <WorkRowTitle title={text}>{children}</WorkRowTitle>
          </WorkRowHeader>
          {link && <ReceiptLink href={link.href}>{link.label}</ReceiptLink>}
          {note && (
            <ReceiptMeta className="hidden @md:inline">{note}</ReceiptMeta>
          )}
          <Trailing
            undoLeft={undoLeft}
            onUndo={undo}
            action={action}
            keep={focus.keep}
          />
        </ReceiptLine>
        {note && status === "failed" && (
          <ReceiptMeta className="block pb-0.5 pl-7 whitespace-normal @md:hidden">
            {note}
          </ReceiptMeta>
        )}
        {hasDetails && (
          <WorkRowPanel>
            <DetailList size="small" items={details} />
          </WorkRowPanel>
        )}
      </WorkRowRoot>
      {announcer}
    </div>
  )
}

export type {
  ActionReceiptProps,
  ActionReceiptStatus,
  NotifyChannel,
  NotifyMenuOptions,
  NotifyProps,
  ReceiptLinkProps,
  ReceiptTextButtonProps,
}
export {
  ActionReceipt,
  NotifyBell,
  ReceiptAction,
  ReceiptLine,
  ReceiptLink,
  ReceiptMeta,
  ReceiptTextButton,
}
