"use client"

import type { Icon } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button, type ButtonProps } from "@/components/ui/button"
import { useKitText } from "@/components/ui/kit-text"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { ChatCardFooter } from "./chat-card"
import { useChange } from "./chat-hooks"
import { IconBox } from "./icon-box"
import { RequestBanner, type RequestBannerProps } from "./request-banner"
import { requestFrameText } from "./request-frame.text"

/* Reads the text when it changes; what is there on mount, such as a request from the history, stays silent. */
function useLiveText(text: string | undefined, slot = "request-live") {
  const { announce, region } = useAnnouncer(slot)
  useChange(text, (next) => {
    if (next) announce(next)
  })
  return region
}

function RequestTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="request-title"
      className={cn(
        "line-clamp-2 text-sm leading-5 font-medium text-foreground",
        className,
      )}
      {...props}
    />
  )
}

function RequestDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="request-description"
      className={cn(
        "mt-0.5 text-[13px] leading-[18px] text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

/* The request content sits on `--card`; `clip`, not `hidden`, so that focus doesn't scroll the card sideways. */
function RequestCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="request-card"
      className={cn(
        "mt-2.5 min-w-0 overflow-clip rounded-lg border border-border bg-card",
        className,
      )}
      {...props}
    />
  )
}

type RequestButtonLook = "ghost" | "raised" | "primary"

type RequestButtonProps = Omit<ButtonProps, "variant" | "size" | "children"> & {
  children?: React.ReactNode
  look?: RequestButtonLook
  icon?: Icon
  /** The chosen answer on its way to the agent: the spinner takes the icon's place. */
  busy?: boolean
}

/* Disabled, it stays in the Tab order (`aria-disabled`): the focus doesn't fall to the body when the answer goes out. */
function RequestButton({
  look = "raised",
  icon: Glyph,
  busy = false,
  disabled,
  className,
  children,
  ...props
}: RequestButtonProps) {
  return (
    <Button
      variant={look === "primary" ? "default" : look}
      size="sm"
      disabled={disabled || busy}
      focusableWhenDisabled
      data-busy={busy || undefined}
      className={cn(
        look === "ghost" && "text-icon hover:text-foreground",
        className,
      )}
      {...props}
    >
      {busy ? (
        <Spinner className="size-3" />
      ) : (
        Glyph && <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />
      )}
      {children}
    </Button>
  )
}

type RequestActionsProps = React.ComponentProps<"div"> & {
  /** The button on the left, the one that declines; the others wrap together, on the right. */
  start?: React.ReactNode
}

function RequestActions({ start, children, ...props }: RequestActionsProps) {
  return (
    <ChatCardFooter variant="inline" {...props}>
      {start}
      <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
        {children}
      </div>
    </ChatCardFooter>
  )
}

type RequestNoteTone = "muted" | "warning" | "danger"

const noteTones: Record<RequestNoteTone, string> = {
  muted: "text-muted-foreground",
  warning: "text-status-warning-text",
  danger: "text-status-danger-text",
}

type RequestNoteProps = React.ComponentProps<"p"> & {
  icon?: Icon
  tone?: RequestNoteTone
}

function RequestNote({
  icon,
  tone = "muted",
  className,
  children,
  ...props
}: RequestNoteProps) {
  return (
    <p
      data-slot="request-note"
      data-tone={tone}
      className={cn(
        "flex items-start gap-1.5 text-[13px] leading-[18px]",
        noteTones[tone],
        className,
      )}
      {...props}
    >
      {icon && <IconBox icon={icon} tone="inherit" className="mt-0.5" />}
      <span className="min-w-0">{children}</span>
    </p>
  )
}

type RequestConfirmation = {
  title: string
  description?: React.ReactNode
  confirmLabel: string
  cancelLabel?: string
}

/* Above an amount, approving asks for a second yes that repeats the change. */
function useConfirmedAction(
  confirmation: RequestConfirmation | undefined,
  action: () => void,
) {
  const words = useKitText(requestFrameText)
  const [open, setOpen] = React.useState(false)
  const run = () => (confirmation ? setOpen(true) : action())
  const dialog = confirmation && (
    <AlertDialog
      open={open}
      onOpenChange={(next, details) => {
        setOpen(next)
        if (!next && details.returnValue === "confirm") action()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirmation.title}</AlertDialogTitle>
          {confirmation.description && (
            <AlertDialogDescription>
              {confirmation.description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            {confirmation.cancelLabel ?? words.back}
          </AlertDialogCancel>
          <AlertDialogAction>{confirmation.confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
  return [run, dialog] as const
}

type RequestResolutionProps = Omit<React.ComponentProps<"div">, "ref"> & {
  /** True when the focus was in the banner that left: the record takes it once and, if it leaves with it, gives it back. */
  focusFrom?: React.RefObject<boolean>
}

/* What stays in the conversation after the answer. Mounted already resolved (the history), it doesn't take the focus. */
function RequestResolution({
  focusFrom,
  className,
  ...props
}: RequestResolutionProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!focusFrom?.current) return
    focusFrom.current = false
    ref.current?.focus({ preventScroll: true })
  }, [focusFrom])
  const watch = React.useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node
      if (!node) return
      return () => {
        if (focusFrom) focusFrom.current = node.contains(document.activeElement)
      }
    },
    [focusFrom],
  )
  return (
    <div
      ref={watch}
      tabIndex={-1}
      data-slot="request-resolution"
      className={cn("grid min-w-0 gap-0.5 outline-none", className)}
      {...props}
    />
  )
}

type RequestFrameProps = Omit<RequestBannerProps, "ref"> & {
  /** The request type (`data-request`), on the banner and on what stays after it. */
  slot: string
  status: string
  /** Answered: the banner leaves and the `resolution`, the record in the conversation, stays. */
  resolved?: boolean
  resolution?: React.ReactNode
  /** What the screen reader hears when the request changes status. */
  announcement?: string
}

const BANNER_TOGGLE = "[data-slot=request-banner-toggle]"

/* The banner while the request waits, the record afterwards; the live region stays mounted across both. */
function RequestFrame({
  slot,
  status,
  resolved,
  resolution,
  announcement,
  ...banner
}: RequestFrameProps) {
  const handoff = React.useRef(false)
  const live = useLiveText(announcement)
  /* The focus moves between banner and record: the ref cleanup runs before the node leaves the DOM, while the focus can still be read. */
  const watch = React.useCallback((node: HTMLElement | null) => {
    if (!node) return
    if (handoff.current) {
      handoff.current = false
      node.querySelector<HTMLElement>(BANNER_TOGGLE)?.focus({
        preventScroll: true,
      })
    }
    return () => {
      handoff.current = node.contains(document.activeElement)
    }
  }, [])
  return (
    <>
      {resolved ? (
        <RequestResolution
          data-request={slot}
          data-status={status}
          focusFrom={handoff}
        >
          {resolution}
        </RequestResolution>
      ) : (
        <RequestBanner
          {...banner}
          ref={watch}
          data-request={slot}
          data-status={status}
        />
      )}
      {live}
    </>
  )
}

type QuietToggleOption<T extends string> = { value: T; label: string }

type QuietToggleProps<T extends string> = {
  label: string
  value: T
  onValueChange: (value: T) => void
  options: readonly QuietToggleOption<T>[]
  className?: string
}

/* The trackless segmented control of the headers: 28px, 13px, the selected one in `--state-active`. */
function QuietToggle<T extends string>({
  label,
  value,
  onValueChange,
  options,
  className,
}: QuietToggleProps<T>) {
  return (
    <SegmentedControl<T>
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next)
      }}
      size="compact"
      className={cn("shrink-0", className)}
    >
      {() => (
        <>
          <SegmentedControlIndicator className="rounded-md" />
          {options.map((option) => (
            <SegmentedControlItem
              key={option.value}
              value={option.value}
              className="flex-none rounded-md"
            >
              {option.label}
            </SegmentedControlItem>
          ))}
        </>
      )}
    </SegmentedControl>
  )
}

export type {
  QuietToggleOption,
  QuietToggleProps,
  RequestActionsProps,
  RequestButtonLook,
  RequestButtonProps,
  RequestConfirmation,
  RequestFrameProps,
  RequestNoteProps,
  RequestNoteTone,
  RequestResolutionProps,
}
export {
  QuietToggle,
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestFrame,
  RequestNote,
  RequestResolution,
  RequestTitle,
  requestFrameText,
  useConfirmedAction,
  useLiveText,
}
