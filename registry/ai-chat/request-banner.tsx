"use client"

import { IconChevronDown } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { useAnnouncer } from "./announcer"
import { useControllableState, useOverflow } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { requestBannerText } from "./request-banner.text"
import { StatusDot } from "./status-dot"

type RequestBannerProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** The request in a few words ("Approval needed", "3 questions"). It becomes the section's name. */
  label: string
  /** The subject, after the label, only with the banner collapsed. */
  summary?: string
  /** An extra that always stays, such as "sent 2 h ago". */
  meta?: React.ReactNode
  /** Replaces the attention dot: the approver's initials, a clock. */
  leading?: React.ReactNode
  /** A mark before the chevron, such as "Draft saved, 1 of 3". */
  note?: React.ReactNode
  /** The error box at the bottom; the dot turns red and, collapsed, the header says "has an error". */
  error?: React.ReactNode
  errorPoliteness?: "polite" | "assertive"
  /** The answer is on its way to the agent (`aria-busy`). */
  busy?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Reads the request when it shows up, without moving the focus. */
  announce?: boolean
}

function useArrival(text: string) {
  const { announce, region } = useAnnouncer("request-banner-announcer")
  React.useEffect(() => {
    if (!text) return
    const timer = window.setTimeout(() => announce(text), 120)
    return () => window.clearTimeout(timer)
  }, [text, announce])
  return region
}

const headerText = "font-normal text-muted-foreground"

type HeaderProps = Pick<
  RequestBannerProps,
  "label" | "summary" | "meta" | "leading" | "note" | "error"
> & {
  open: boolean
  id: string
  onToggle: () => void
  chevronRef: React.Ref<HTMLButtonElement>
}

function Header({
  label,
  summary,
  meta,
  leading,
  note,
  error,
  open,
  id,
  onToggle,
  chevronRef,
}: HeaderProps) {
  const words = useKitText(requestBannerText)
  const expand = { "aria-expanded": open, "aria-controls": `${id}-body` }
  return (
    <div className="flex min-h-10 min-w-0 items-center gap-2 pr-1.5 pl-3">
      <button
        type="button"
        data-slot="request-banner-toggle"
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={onToggle}
        className="flex min-h-7 min-w-0 flex-1 items-center gap-2 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        {...expand}
      >
        {leading ?? <StatusDot tone={error ? "danger" : "warning"} halo />}
        <span className="min-w-0 truncate font-medium">
          {label}
          {meta && <span className={headerText}> · {meta}</span>}
          {!open && error && (
            <span className="font-normal text-status-danger-text">
              {" "}
              · {words.hasError}
            </span>
          )}
          {!open && summary && <span className={headerText}> · {summary}</span>}
        </span>
      </button>
      {note && (
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-faint-foreground [&>svg]:size-3">
          {note}
        </span>
      )}
      <IconAction
        ref={chevronRef}
        label={open ? words.hide : words.show}
        icon={IconChevronDown}
        onClick={onToggle}
        iconClassName={cn(
          "transition-[rotate] duration-150 ease-out reduced-motion:transition-none",
          open && "rotate-180",
        )}
        {...expand}
      />
    </div>
  )
}

/* Contract with the stack above the composer: `--request-banner-max-height` is the space left, never less than 160px. */
const bodyHeight =
  "max-h-[max(10rem,min(32rem,var(--request-banner-max-height,50dvh)))]"

type BodyProps = React.PropsWithChildren<{
  id: string
  label: string
  open: boolean
}>

/* Stays mounted while collapsed: the draft of an answer survives. */
function Body({ id, label, open, children }: BodyProps) {
  const words = useKitText(requestBannerText)
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const scrolls = useOverflow(node, "y")
  const region = scrolls
    ? {
        role: "region",
        tabIndex: 0,
        "aria-label": words.region(label),
      }
    : {}
  return (
    <div
      ref={setNode}
      id={`${id}-body`}
      hidden={!open}
      data-slot="request-banner-body"
      className={cn(
        bodyHeight,
        "min-w-0 overflow-auto overscroll-contain border-t border-border-subtle p-3 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
      )}
      {...region}
    >
      {children}
    </div>
  )
}

function RequestBanner({
  label,
  summary,
  meta,
  leading,
  note,
  error,
  errorPoliteness = "polite",
  busy,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  announce = true,
  className,
  children,
  onKeyDown,
  ...props
}: RequestBannerProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const id = React.useId()
  const chevronRef = React.useRef<HTMLButtonElement>(null)
  React.useLayoutEffect(() => {
    if (open) return
    const body = document.getElementById(`${id}-body`)
    if (body?.contains(document.activeElement)) chevronRef.current?.focus()
  }, [open, id])
  const arrival = useArrival(
    announce ? [label, summary].filter(Boolean).join(": ") : "",
  )

  const onBannerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (event.key !== "Escape" || event.defaultPrevented || !open) return
    if (!event.currentTarget.contains(event.target as Node)) return
    event.preventDefault()
    setOpen(false)
    chevronRef.current?.focus()
  }

  return (
    <section
      {...props}
      data-slot="request-banner"
      data-open={open || undefined}
      aria-label={label}
      aria-busy={busy || undefined}
      onKeyDown={onBannerKeyDown}
      className={cn(
        "flex min-w-0 flex-col overflow-clip rounded-xl border border-border bg-surface-raised text-sm text-foreground",
        className,
      )}
    >
      <Header
        {...{ label, summary, meta, leading, note, error, open, id }}
        onToggle={() => setOpen(!open)}
        chevronRef={chevronRef}
      />
      <Body id={id} label={label} open={open}>
        {children}
      </Body>
      <div aria-live={errorPoliteness} data-slot="request-banner-error">
        {error && (
          <div
            id={`${id}-error`}
            className={
              open
                ? "mx-3 mb-3 rounded-md border border-status-danger/25 bg-status-danger/6 px-2.5 py-1.5 text-[13px] leading-[18px] text-status-danger-text"
                : "sr-only"
            }
          >
            {error}
          </div>
        )}
      </div>
      {arrival}
    </section>
  )
}

export type { RequestBannerProps }
export { RequestBanner, requestBannerText }
