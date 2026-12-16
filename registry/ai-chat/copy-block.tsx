"use client"

import { IconTextWrap } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { formatNumber } from "./chat-format"
import { useControllableState, useOverflow } from "./chat-hooks"
import { CopyAction, IconAction } from "./icon-action"

/* The end of the scroll also changes when the text grows: the child joins the ResizeObserver. */
function useAtEnd(scroller: HTMLElement | null) {
  const [atEnd, setAtEnd] = React.useState(true)
  React.useEffect(() => {
    if (!scroller) return
    const read = () =>
      setAtEnd(
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1,
      )
    const sizes = new ResizeObserver(read)
    for (const node of [scroller, scroller.firstElementChild])
      if (node) sizes.observe(node)
    scroller.addEventListener("scroll", read, { passive: true })
    read()
    return () => {
      sizes.disconnect()
      scroller.removeEventListener("scroll", read)
    }
  }, [scroller])
  return atEnd
}

function Counter({ length, limit }: { length: number; limit: number }) {
  const over = length - limit
  return (
    <span
      data-slot="copy-block-counter"
      data-over={over > 0 || undefined}
      className="text-faint-foreground tabular-nums data-over:text-status-danger-text"
    >
      <span aria-hidden="true">
        {formatNumber(length)}/{formatNumber(limit)}
        {over > 0 && ` · over by ${formatNumber(over)}`}
      </span>
      <span className="sr-only">
        {`${formatNumber(length)} of ${formatNumber(limit)} characters`}
        {over > 0 && `, over by ${formatNumber(over)}`}
      </span>
    </span>
  )
}

type CopyBlockProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onCopy"
> & {
  text: string
  /** What it is: "Caption", "Hashtags", "UTM link", "Script". */
  label?: string
  /** `code` (link, UTM, code) uses mono, doesn't wrap and gets the "Wrap lines" button. */
  variant?: "prose" | "code"
  /** The platform's limit: shows "98/2,200" and turns red when exceeded. */
  limit?: number
  wrap?: boolean
  defaultWrap?: boolean
  onWrapChange?: (wrap: boolean) => void
  /** What the screen reader hears on copy, such as "Caption copied". */
  announcement?: string
  onCopy?: (text: string) => void
}

type HeaderProps = Pick<
  CopyBlockProps,
  "text" | "label" | "limit" | "announcement" | "onCopy"
> & {
  /** Without a value, the block has no "Wrap lines" button. */
  wrapped?: boolean
  onWrapToggle: (wrap: boolean) => void
}

/* The header stays out of a selection: copying by hand takes only the text, also in the clean copy (`copyCleanText`). */
function Header({
  text,
  label,
  limit,
  announcement,
  onCopy,
  wrapped,
  onWrapToggle,
}: HeaderProps) {
  return (
    <div
      data-clipboard-ignore=""
      className={cn(
        "flex h-8 items-center gap-2 pr-1.5 pl-3 text-xs select-none",
        !label && "absolute top-0 right-0 z-10 pl-0",
      )}
    >
      {label && (
        <span className="truncate font-medium text-muted-foreground">
          {label}
        </span>
      )}
      {limit !== undefined && (
        <Counter length={Array.from(text).length} limit={limit} />
      )}
      <span className="ml-auto flex shrink-0 gap-0.5">
        {wrapped !== undefined && (
          <IconAction
            size="xs"
            label="Wrap lines"
            icon={IconTextWrap}
            pressed={wrapped}
            onPressedChange={onWrapToggle}
          />
        )}
        <CopyAction
          size="xs"
          text={text}
          announcement={announcement}
          onCopy={onCopy}
        />
      </span>
    </div>
  )
}

function CopyBlock({
  text,
  label,
  variant = "prose",
  limit,
  wrap,
  defaultWrap = false,
  onWrapChange,
  announcement = "Copied",
  onCopy,
  className,
  ...props
}: CopyBlockProps) {
  const [scroller, setScroller] = React.useState<HTMLDivElement | null>(null)
  const scrolls = useOverflow(scroller, "both")
  const down = useOverflow(scroller, "y")
  const atEnd = useAtEnd(scroller)
  const [wrapped, setWrapped] = useControllableState({
    value: wrap,
    defaultValue: defaultWrap,
    onChange: onWrapChange,
  })
  const code = variant === "code"
  return (
    <div
      data-slot="copy-block"
      data-variant={variant}
      data-wrap={(code && wrapped) || undefined}
      className={cn(
        "relative my-3 min-w-0 overflow-hidden rounded-lg border bg-surface-recessed text-foreground",
        className,
      )}
      {...props}
    >
      <Header
        text={text}
        label={label}
        limit={limit}
        announcement={announcement}
        onCopy={onCopy}
        wrapped={code ? wrapped : undefined}
        onWrapToggle={setWrapped}
      />
      <div
        ref={setScroller}
        {...(scrolls && {
          role: "region",
          tabIndex: 0,
          "aria-label": `${label ?? "Text"}, scroll to read`,
        })}
        className="relative max-h-[360px] overflow-auto outline-ring [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <div
          className={cn(
            "px-3 pt-1 pb-3 text-sm leading-[22px] font-normal break-words whitespace-pre-wrap",
            !label && "py-2.5 pr-18",
            code &&
              "font-mono text-[12.5px] leading-5 tracking-normal break-normal",
            code && !wrapped && "w-max min-w-full whitespace-pre",
            code && wrapped && "[overflow-wrap:anywhere]",
          )}
        >
          {text}
        </div>
        {down && (
          <div
            aria-hidden="true"
            data-end={atEnd || undefined}
            className="pointer-events-none sticky bottom-0 -mt-6 h-6 bg-linear-to-b from-transparent to-surface-recessed transition-opacity duration-150 data-end:opacity-0 reduced-motion:transition-none"
          />
        )}
      </div>
    </div>
  )
}

export type { CopyBlockProps }
export { CopyBlock }
