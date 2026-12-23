import { type RenderProp, renderElement } from "@ui-sdk/react/primitive"
import { cn } from "cn"
import * as React from "react"

type ItemListProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Above the rows. Without it, name the list with `aria-label`. */
  title?: React.ReactNode
}

/* A group of rows that each open something, such as what waits for the person. */
function ItemList({ title, className, children, ...props }: ItemListProps) {
  const id = React.useId()
  return (
    <section
      data-slot="item-list"
      aria-labelledby={title ? id : undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
      {title && (
        <h2
          id={id}
          className="border-b px-3 pb-2 text-[13px] leading-5 font-medium"
        >
          {title}
        </h2>
      )}
      <ul className="divide-y">{children}</ul>
    </section>
  )
}

type ItemRowProps = {
  /** An avatar, a face or an icon, on the left. */
  media?: React.ReactNode
  title: string
  /** Up to two lines, below the title. */
  detail?: React.ReactNode
  /** Beside the title, faint, such as the time. */
  note?: React.ReactNode
  /** Where the whole row leads. */
  href?: string
  /** The router's link, such as `<Link to="/tasks" />`, in place of the `<a>`. */
  render?: RenderProp
  /** Without `href` or `render`, the whole row is a button. */
  onOpen?: () => void
  /** A button on the right, always in view. */
  action?: React.ReactNode
  /** Buttons that show on hover and focus, before the `action`; on touch they are always in view. */
  hoverAction?: React.ReactNode
  /** Below the row, such as a reply box. */
  children?: React.ReactNode
  className?: string
}

const target =
  "min-w-0 cursor-pointer truncate text-left text-sm font-medium text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"

type TargetProps = Pick<ItemRowProps, "title" | "href" | "render" | "onOpen">

/* The title is the link and covers the row, so the buttons on the right are not inside another control. */
function ItemTarget({ title, href, render, onOpen }: TargetProps) {
  if (href === undefined && !render && !onOpen)
    return <span className="truncate text-sm font-medium">{title}</span>
  const button = href === undefined && !render
  return renderElement(
    button ? "button" : "a",
    {
      href,
      type: button ? "button" : undefined,
      onClick: onOpen,
      "data-slot": "item-row-target",
      className: target,
      children: title,
    },
    render,
  )
}

function ItemRow({
  media,
  title,
  detail,
  note,
  href,
  render,
  onOpen,
  action,
  hoverAction,
  children,
  className,
}: ItemRowProps) {
  const opens = href !== undefined || Boolean(render || onOpen)
  return (
    <li data-slot="item-row" className={cn("py-1", className)}>
      <div
        className={cn(
          "group/item relative flex items-start gap-3 rounded-lg px-3 py-2.5 text-[13px] leading-5",
          opens && "hover:bg-surface-raised",
        )}
      >
        {media}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <ItemTarget {...{ title, href, render, onOpen }} />
            {note && (
              <span className="shrink-0 text-xs text-faint-foreground tabular-nums">
                {note}
              </span>
            )}
          </div>
          {detail && (
            <p className="line-clamp-2 text-pretty text-muted-foreground">
              {detail}
            </p>
          )}
        </div>
        {(hoverAction || action) && (
          <div className="relative z-1 flex shrink-0 items-center gap-1.5 self-center">
            {hoverAction && (
              <span className="opacity-0 transition-opacity group-hover/item:opacity-100 group-focus-within/item:opacity-100 has-aria-expanded:opacity-100 reduced-motion:transition-none [@media(hover:none)]:opacity-100">
                {hoverAction}
              </span>
            )}
            {action}
          </div>
        )}
      </div>
      {children}
    </li>
  )
}

export type { ItemListProps, ItemRowProps }
export { ItemList, ItemRow }
