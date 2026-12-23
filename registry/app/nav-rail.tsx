"use client"

import { type RenderProp, renderElement } from "@ui-sdk/react/primitive"
import { cn } from "cn"
import type * as React from "react"

import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { partClass } from "@/lib/part-class"

type NavRailProps = React.ComponentProps<"nav">

function NavRail({
  "aria-label": ariaLabel = "Main",
  className,
  ...props
}: NavRailProps) {
  return (
    <nav
      data-slot="nav-rail"
      aria-label={ariaLabel}
      className={cn(
        "flex h-full w-13 shrink-0 flex-col items-center border-e border-rail-border bg-rail pb-3",
        className,
      )}
      {...props}
    />
  )
}

function NavRailHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="nav-rail-header"
      className={cn(
        "mb-0.75 flex h-11 w-full shrink-0 items-center justify-center",
        className,
      )}
      {...props}
    />
  )
}

/* The padding leaves room for the focus ring inside the scroll; the negative margin keeps the first item in place. */
function NavRailContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="nav-rail-content"
      className={cn(
        "-mt-1.5 flex min-h-0 w-full flex-1 flex-col items-center gap-1.75 overflow-y-auto py-1.5 [scrollbar-width:none]",
        className,
      )}
      {...props}
    />
  )
}

function NavRailFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="nav-rail-footer"
      className={cn(
        "mt-auto flex w-full shrink-0 flex-col items-center gap-1.5",
        className,
      )}
      {...props}
    />
  )
}

type NavRailItemProps = Omit<
  React.ComponentProps<typeof TooltipTrigger>,
  "children" | "render"
> & {
  /** Any node, usually a Tabler icon; an svg without a `size-*` class gets 18px. */
  icon: React.ReactNode
  /** The tooltip on the right and the accessible name. */
  label: string
  /** Marks the page that is open with `aria-current="page"` and the tint. */
  current?: boolean
  /** Renders an `<a>`; without `href` or `render`, the item is a button. */
  href?: string
  /** Another element in place of the `<a>`, such as the app router's link; gets `href`, `data-slot` and the item. */
  render?: RenderProp
  /** A gray dot in the corner for something new in that section, like the unread dot of a sidebar row. */
  badge?: boolean
  /** What the dot means, added to the accessible name. */
  badgeLabel?: string
  /** Shown in the tooltip, such as "mod+1". Doesn't register the key. */
  shortcut?: string
}

/* A 15% tint, not --accent: the solid tone disappears on the rail's gray. */
const itemClass =
  "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rail-icon no-underline outline-none transition-colors select-none hover:bg-emphasis/15 hover:text-icon focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-rail aria-[current=page]:bg-emphasis/15 aria-[current=page]:text-icon reduced-motion:transition-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5"

function NavRailItem({
  icon,
  label,
  current = false,
  href,
  render,
  badge = false,
  badgeLabel = "New activity",
  shortcut,
  className,
  ...props
}: NavRailItemProps) {
  const button = href === undefined && render === undefined
  const item = {
    href,
    type: button ? "button" : undefined,
    "data-slot": "nav-rail-item",
  }
  return (
    <Tooltip type="label" shortcut={shortcut}>
      <TooltipTrigger
        render={(part) =>
          renderElement(button ? "button" : "a", { ...part, ...item }, render)
        }
        aria-current={current ? "page" : undefined}
        className={partClass(itemClass, className)}
        {...props}
      >
        <span aria-hidden="true" className="contents">
          {icon}
        </span>
        {badge && (
          <StatusDot tone="neutral" className="absolute top-1 right-1" />
        )}
      </TooltipTrigger>
      <TooltipContent side="right" className="px-2 py-1 font-medium">
        {label}
        {badge && <span className="sr-only">, {badgeLabel}</span>}
        {shortcut && <TooltipShortcut />}
      </TooltipContent>
    </Tooltip>
  )
}

export type { NavRailItemProps, NavRailProps }
export { NavRail, NavRailContent, NavRailFooter, NavRailHeader, NavRailItem }
