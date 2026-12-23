"use client"

import { IconX } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { IconAction } from "./icon-action"
import { sidePanelText, useOptionalSidePanel } from "./side-panel"

type DetailPanelProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  /** Beside the close button, such as a link to the full page. */
  actions?: React.ReactNode
  /** Stays at the bottom, such as the composer of the replies. */
  footer?: React.ReactNode
  /** The scroll starts at the end and stays there as content arrives, for a list of replies. */
  follow?: boolean
  /** Without it, the close button closes the `SidePanelLayout` around; without one, there is no button. */
  onClose?: () => void
}

/* The content of a side panel about one thing: a title instead of the tabs of `SidePanel`. */
function DetailPanel({
  title,
  actions,
  footer,
  follow,
  onClose,
  className,
  children,
  ...props
}: DetailPanelProps) {
  const id = React.useId()
  const words = useKitText(sidePanelText)
  const close = useOptionalSidePanel()?.close
  const onPress = onClose ?? close
  return (
    <div
      data-slot="detail-panel"
      className={cn(
        "flex h-full min-h-0 flex-col bg-sidebar text-sm [--agent-avatar-ring:var(--sidebar)] [--face-ring:var(--sidebar)]",
        className,
      )}
      {...props}
    >
      <div className="flex h-11 shrink-0 items-center gap-0.5 border-b pr-[11.5px] pl-4">
        <h2 id={id} className="mr-auto truncate font-medium">
          {title}
        </h2>
        {actions}
        {onPress && (
          <IconAction
            label={words.close}
            icon={IconX}
            side="bottom"
            onClick={onPress}
          />
        )}
      </div>
      <section
        aria-labelledby={id}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a region that scrolls has to take the focus to scroll with the keys
        tabIndex={0}
        className={cn(
          "min-h-0 flex-1 overflow-y-auto outline-ring [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2",
          follow && "flex flex-col-reverse",
        )}
      >
        {/* The reversed order holds the scroll at the end; `mb-auto` keeps short content at the top. */}
        <div className={cn(follow && "mb-auto")}>{children}</div>
      </section>
      {footer && <div className="shrink-0 p-3">{footer}</div>}
    </div>
  )
}

type DetailSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  /** At the end of the title's line, such as a count or a button. */
  end?: React.ReactNode
}

function DetailSection({
  title,
  end,
  className,
  children,
  ...props
}: DetailSectionProps) {
  return (
    <section
      data-slot="detail-section"
      className={cn(
        "grid grid-cols-1 gap-2 border-t px-4 py-3 first:border-t-0",
        className,
      )}
      {...props}
    >
      {title && (
        <div className="flex items-center justify-between gap-2 text-xs leading-4 text-muted-foreground tabular-nums">
          <h3 className="truncate font-medium">{title}</h3>
          {end}
        </div>
      )}
      {children}
    </section>
  )
}

type DetailRowProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** An avatar, a face or an icon. */
  media?: React.ReactNode
  title: React.ReactNode
  /** After the title, fainter: "(you)". */
  note?: React.ReactNode
  detail?: React.ReactNode
  /** On the right, such as a status or a button. */
  end?: React.ReactNode
}

function DetailRow({
  media,
  title,
  note,
  detail,
  end,
  className,
  ...props
}: DetailRowProps) {
  return (
    <div
      data-slot="detail-row"
      className={cn("flex min-w-0 items-center gap-2.5", className)}
      {...props}
    >
      {media}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] leading-[18px]">
          {title}
          {note && <span className="text-muted-foreground"> {note}</span>}
        </p>
        {detail && (
          <p className="truncate text-xs leading-4 text-muted-foreground">
            {detail}
          </p>
        )}
      </div>
      {end}
    </div>
  )
}

type DetailProfileProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** A large face or avatar. */
  media?: React.ReactNode
  title: React.ReactNode
  detail?: React.ReactNode
}

/* Who or what the panel is about, centered at its top. */
function DetailProfile({
  media,
  title,
  detail,
  className,
  children,
  ...props
}: DetailProfileProps) {
  return (
    <div
      data-slot="detail-profile"
      className={cn(
        "flex flex-col items-center px-4 py-5 text-center",
        className,
      )}
      {...props}
    >
      {media}
      <p className="mt-2.5 text-sm font-medium">{title}</p>
      {detail && (
        <p className="mt-0.5 text-xs leading-4 text-muted-foreground">
          {detail}
        </p>
      )}
      {children}
    </div>
  )
}

export type {
  DetailPanelProps,
  DetailProfileProps,
  DetailRowProps,
  DetailSectionProps,
}
export { DetailPanel, DetailProfile, DetailRow, DetailSection }
