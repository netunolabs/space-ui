import { cn } from "cn"
import type * as React from "react"

type ReferenceCardProps = {
  /** An icon, in a gray 32px box. */
  icon?: React.ReactNode
  /** In place of the boxed icon: a thumbnail, an `IconTile` or a face. */
  media?: React.ReactNode
  title: string
  /** Where the item is, or what is in it: "3 posts · Dec 14 – 20". */
  detail?: React.ReactNode
  /** What happens with the item now, such as a `StatusLabel`. */
  status?: React.ReactNode
  /** A button on the right. Without it, the whole card opens with `onOpen`. */
  action?: React.ReactNode
  /** Opens the item from anywhere on the card. It has no effect with an `action`. */
  onOpen?: () => void
  className?: string
}

const card =
  "flex min-w-0 items-center gap-2.5 rounded-xl bg-card p-2 text-left text-[13px] leading-[18px] text-card-foreground shadow-control"

/* An item of another screen in the conversation: a file, a task, a group of posts. */
function ReferenceCard({
  icon,
  media,
  title,
  detail,
  status,
  action,
  onOpen,
  className,
}: ReferenceCardProps) {
  const content = (
    <>
      {media ??
        (icon && (
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-recessed text-icon [&>svg]:size-4"
          >
            {icon}
          </span>
        ))}
      <span className="min-w-0 flex-1 pr-1">
        <span className="block truncate font-medium">{title}</span>{" "}
        {detail && (
          <span className="block truncate text-xs leading-4 text-muted-foreground tabular-nums">
            {detail}
          </span>
        )}
      </span>
      {status}
      {action}
    </>
  )
  if (!onOpen || action)
    return (
      <div data-slot="reference-card" className={cn(card, className)}>
        {content}
      </div>
    )
  return (
    <button
      type="button"
      data-slot="reference-card"
      onClick={onOpen}
      className={cn(
        card,
        "cursor-pointer transition-shadow outline-none hover:shadow-control-hover focus-visible:ring-2 focus-visible:ring-ring reduced-motion:transition-none",
        className,
      )}
    >
      {content}
    </button>
  )
}

export type { ReferenceCardProps }
export { ReferenceCard }
