import { cn } from "cn"
import type * as React from "react"

type EmptyStateProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode
  /** What is missing, in a few words: "No conversations yet". */
  title: React.ReactNode
  /** Why it is empty, or what will show up here. */
  description?: React.ReactNode
  /** The next step: one or two buttons. */
  children?: React.ReactNode
}

/* It centers itself in a flex or grid parent. */
function EmptyState({
  icon,
  title,
  description,
  className,
  children,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "m-auto flex max-w-sm flex-col items-center gap-1 px-6 py-10 text-center text-sm",
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="mb-2 text-icon [&>svg:not([class*='size-'])]:size-6"
        >
          {icon}
        </span>
      )}
      <p className="font-medium">{title}</p>
      {description && (
        <p className="text-pretty text-muted-foreground">{description}</p>
      )}
      {children && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  )
}

export type { EmptyStateProps }
export { EmptyState }
