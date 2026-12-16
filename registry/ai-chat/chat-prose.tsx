"use client"

import { IconExternalLink } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { isExternalHref, safeHref } from "./chat-format"
import { useMergedRef, useOverflow } from "./chat-hooks"

/* Only raw markdown elements: anything with `data-slot` (a kit component) and what is
   inside it stay out. h5 and h6 look like h4. */
const prose = cn(
  "min-w-0 text-sm leading-[22px] font-normal break-words text-foreground",
  "[&>:first-child]:mt-0 [&>:last-child]:mb-0",
  "[&_h1:where(:not([data-slot],&_[data-slot]_*))]:mt-5 [&_h1:where(:not([data-slot],&_[data-slot]_*))]:mb-2 [&_h1:where(:not([data-slot],&_[data-slot]_*))]:text-lg [&_h1:where(:not([data-slot],&_[data-slot]_*))]:leading-[26px] [&_h1:where(:not([data-slot],&_[data-slot]_*))]:font-semibold [&_h1:where(:not([data-slot],&_[data-slot]_*))]:tracking-[-0.015em]",
  "[&_h2:where(:not([data-slot],&_[data-slot]_*))]:mt-4 [&_h2:where(:not([data-slot],&_[data-slot]_*))]:mb-2 [&_h2:where(:not([data-slot],&_[data-slot]_*))]:text-base [&_h2:where(:not([data-slot],&_[data-slot]_*))]:leading-6 [&_h2:where(:not([data-slot],&_[data-slot]_*))]:font-semibold [&_h2:where(:not([data-slot],&_[data-slot]_*))]:tracking-[-0.012em]",
  "[&_h3:where(:not([data-slot],&_[data-slot]_*))]:mt-3 [&_h3:where(:not([data-slot],&_[data-slot]_*))]:mb-1.5 [&_h3:where(:not([data-slot],&_[data-slot]_*))]:text-sm [&_h3:where(:not([data-slot],&_[data-slot]_*))]:leading-[22px] [&_h3:where(:not([data-slot],&_[data-slot]_*))]:font-semibold",
  "[&_:is(h4,h5,h6):where(:not([data-slot],&_[data-slot]_*))]:mt-3 [&_:is(h4,h5,h6):where(:not([data-slot],&_[data-slot]_*))]:mb-1 [&_:is(h4,h5,h6):where(:not([data-slot],&_[data-slot]_*))]:text-sm [&_:is(h4,h5,h6):where(:not([data-slot],&_[data-slot]_*))]:leading-[22px] [&_:is(h4,h5,h6):where(:not([data-slot],&_[data-slot]_*))]:font-medium",
  "[&_p:where(:not([data-slot],&_[data-slot]_*))]:mb-2",
  "[&_:is(ul,ol):where(:not([data-slot],&_[data-slot]_*))]:mb-2 [&_:is(ul,ol):where(:not([data-slot],&_[data-slot]_*))]:pl-5",
  "[&_ul:where(:not([data-slot],&_[data-slot]_*))]:list-disc [&_ol:where(:not([data-slot],&_[data-slot]_*))]:list-decimal",
  "[&_li:where(:not([data-slot],&_[data-slot]_*))]:mb-1 [&_li:where(:not([data-slot],&_[data-slot]_*))::marker]:text-muted-foreground",
  "[&_ol:has(>li:nth-child(10)):where(:not([data-slot],&_[data-slot]_*))]:pl-[calc(1.25rem+1ch)] [&_ol:has(>li:nth-child(100)):where(:not([data-slot],&_[data-slot]_*))]:pl-[calc(1.25rem+2ch)]",
  "[&_blockquote:where(:not([data-slot],&_[data-slot]_*))]:my-2 [&_blockquote:where(:not([data-slot],&_[data-slot]_*))]:border-l-2 [&_blockquote:where(:not([data-slot],&_[data-slot]_*))]:border-border [&_blockquote:where(:not([data-slot],&_[data-slot]_*))]:pl-3 [&_blockquote:where(:not([data-slot],&_[data-slot]_*))]:text-muted-foreground",
  "[&_blockquote_p:where(:not([data-slot],&_[data-slot]_*))]:mb-1 [&_blockquote>:last-child]:mb-0",
  "[&_hr:where(:not([data-slot],&_[data-slot]_*))]:my-4 [&_hr:where(:not([data-slot],&_[data-slot]_*))]:h-px [&_hr:where(:not([data-slot],&_[data-slot]_*))]:border-0 [&_hr:where(:not([data-slot],&_[data-slot]_*))]:bg-border",
  "[&_strong:where(:not([data-slot],&_[data-slot]_*))]:font-semibold",
  "[&_a:where(:not([data-slot],&_[data-slot]_*))]:rounded-xs [&_a:where(:not([data-slot],&_[data-slot]_*))]:text-foreground [&_a:where(:not([data-slot],&_[data-slot]_*))]:underline [&_a:where(:not([data-slot],&_[data-slot]_*))]:decoration-input [&_a:where(:not([data-slot],&_[data-slot]_*))]:underline-offset-2 [&_a:where(:not([data-slot],&_[data-slot]_*))]:transition-[text-decoration-color]",
  "[&_a:where(:not([data-slot],&_[data-slot]_*)):hover]:decoration-foreground",
  "[&_code:where(:not([data-slot],&_[data-slot]_*))]:rounded-sm [&_code:where(:not([data-slot],&_[data-slot]_*))]:bg-surface-recessed [&_code:where(:not([data-slot],&_[data-slot]_*))]:px-1.5 [&_code:where(:not([data-slot],&_[data-slot]_*))]:py-0.5 [&_code:where(:not([data-slot],&_[data-slot]_*))]:font-mono [&_code:where(:not([data-slot],&_[data-slot]_*))]:text-[12.5px] [&_code:where(:not([data-slot],&_[data-slot]_*))]:tracking-normal",
  "[&_pre:where(:not([data-slot],&_[data-slot]_*))]:my-3 [&_pre:where(:not([data-slot],&_[data-slot]_*))]:overflow-x-auto [&_pre:where(:not([data-slot],&_[data-slot]_*))]:rounded-xl [&_pre:where(:not([data-slot],&_[data-slot]_*))]:bg-surface-recessed [&_pre:where(:not([data-slot],&_[data-slot]_*))]:px-3.5 [&_pre:where(:not([data-slot],&_[data-slot]_*))]:py-3 [&_pre:where(:not([data-slot],&_[data-slot]_*))]:font-mono [&_pre:where(:not([data-slot],&_[data-slot]_*))]:text-[12.5px] [&_pre:where(:not([data-slot],&_[data-slot]_*))]:leading-5",
  "[&_pre_code:where(:not([data-slot],&_[data-slot]_*))]:bg-transparent [&_pre_code:where(:not([data-slot],&_[data-slot]_*))]:p-0",
  "[&>table:where(:not([data-slot]))]:my-3 [&_table:where(:not([data-slot],&_[data-slot]_*))]:border-collapse [&_table:where(:not([data-slot],&_[data-slot]_*))]:text-sm [&_table:where(:not([data-slot],&_[data-slot]_*))]:leading-5",
  "[&_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:border [&_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:border-border [&_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:px-2.5 [&_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:py-1.5 [&_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:text-left [&_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:align-top",
  "[&_th:where(:not([data-slot],&_[data-slot]_*))]:bg-surface-recessed [&_th:where(:not([data-slot],&_[data-slot]_*))]:font-medium [&_td:where(:not([data-slot],&_[data-slot]_*))]:tabular-nums",
  "[&_[align=right]:where(:not([data-slot],&_[data-slot]_*))]:text-right",
  "[&_[data-variant=framed]>table:where(:not([data-slot],&_[data-slot]_*))]:w-full [&_[data-variant=framed]>table:where(:not([data-slot],&_[data-slot]_*))]:text-[13px] [&_[data-variant=framed]>table:where(:not([data-slot],&_[data-slot]_*))]:leading-[18px]",
  "[&_[data-variant=framed]_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:border-x-0 [&_[data-variant=framed]_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:border-b-0 [&_[data-variant=framed]_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:px-3 [&_[data-variant=framed]_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:py-[7px] [&_[data-variant=framed]_:is(th,td):where(:not([data-slot],&_[data-slot]_*))]:whitespace-nowrap",
  "[&_[data-variant=framed]_th:where(:not([data-slot],&_[data-slot]_*))]:border-t-0 [&_[data-variant=framed]_th:where(:not([data-slot],&_[data-slot]_*))]:text-muted-foreground",
)

/* The text link outside prose, on an <a> or a <button>: the quiet underline lights up on hover, and focus gets a ring. */
const textLink =
  "rounded-sm text-foreground underline decoration-input underline-offset-3 outline-none hover:decoration-current focus-visible:ring-[3px] focus-visible:ring-ring"

function ChatProse({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="chat-prose" className={cn(prose, className)} {...props} />
  )
}

/* `node` is what react-markdown passes to `components`: it doesn't go to the DOM. */
type MarkdownNode = { node?: unknown }

type ChatProseLinkProps = React.ComponentProps<"a"> &
  MarkdownNode & {
    /** By default, every http(s) link to another site, including `//host`, opens in a new tab with the icon. */
    external?: boolean
  }

/* The model's href goes through safeHref (an unsafe one becomes plain text), and the spread comes first so nobody replaces `rel`. */
function ChatProseLink({
  href,
  external,
  children,
  node: _node,
  ...props
}: ChatProseLinkProps) {
  const safe = safeHref(href)
  if (safe === undefined)
    return (
      <span className={cn(props.className, "no-underline hover:no-underline")}>
        {children}
      </span>
    )
  const opensOutside = external ?? isExternalHref(safe)
  if (!opensOutside)
    return (
      <a {...props} href={safe}>
        {children}
      </a>
    )
  return (
    <a {...props} href={safe} target="_blank" rel="noopener noreferrer">
      {children}
      <IconExternalLink
        aria-hidden="true"
        stroke={1.75}
        className="ml-0.5 inline-block size-3 align-[-1px] text-icon"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

type ChatProseTableProps = React.ComponentProps<"table"> &
  MarkdownNode & {
    /** Name of the region when the table scrolls: "Table: posts of the week". */
    label?: string
    /** Cells don't wrap. Stays in the column while it fits; then grows centered up to 1000px, if the column sets `--chat-breakout`. */
    wide?: boolean
    /** `framed`: rounded frame, only the dividers between rows, 13px and full width. */
    variant?: "grid" | "framed"
  }

/* Only becomes a focusable region when it scrolls: a table that fits gets no Tab stop. */
function ChatProseTable({
  label = "Table",
  wide,
  variant = "grid",
  className,
  node: _node,
  ...props
}: ChatProseTableProps) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const overflows = useOverflow(box)
  return (
    <div
      ref={setBox}
      {...(overflows && { role: "region", "aria-label": label, tabIndex: 0 })}
      data-chat-prose="table"
      data-wide={wide || undefined}
      data-variant={variant}
      data-overflow={overflows || undefined}
      className={cn(
        "my-3 overflow-x-auto outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        variant === "framed"
          ? "rounded-[10px] inset-ring inset-ring-border"
          : "rounded-xs",
        wide &&
          "relative left-1/2 w-max max-w-[min(1000px,var(--chat-breakout,100%))] min-w-full -translate-x-1/2",
      )}
    >
      <table
        className={cn(
          wide && "[&_td]:whitespace-nowrap [&_th]:whitespace-nowrap",
          className,
        )}
        {...props}
      />
    </div>
  )
}

type ChatProsePreProps = React.ComponentProps<"pre"> &
  MarkdownNode & {
    /** Name of the region when the block scrolls. */
    label?: string
  }

/* The markdown `pre`: like the table, it only becomes a focusable region when a long line scrolls. */
function ChatProsePre({
  label = "Code",
  className,
  node: _node,
  ref,
  ...props
}: ChatProsePreProps) {
  const [box, setBox] = React.useState<HTMLPreElement | null>(null)
  const boxRef = useMergedRef(setBox, ref)
  const overflows = useOverflow(box)
  return (
    <pre
      ref={boxRef}
      {...(overflows && { role: "region", "aria-label": label, tabIndex: 0 })}
      data-chat-prose="pre"
      data-overflow={overflows || undefined}
      className={cn(
        "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    />
  )
}

export type { ChatProseLinkProps, ChatProsePreProps, ChatProseTableProps }
export { ChatProse, ChatProseLink, ChatProsePre, ChatProseTable, textLink }
