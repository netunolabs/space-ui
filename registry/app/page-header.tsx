import { cn } from "cn"
import type * as React from "react"

type PageHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  /** Before the name, such as a back button or the one that opens the menu on phones. */
  leading?: React.ReactNode
  /** An avatar, a face, an `IconTile` or an icon, at 20px. */
  icon?: React.ReactNode
  /** The page's name, or a breadcrumb that ends with it. */
  title: React.ReactNode
  /** One line about the page, after the name. It leaves when the bar is narrow. */
  about?: React.ReactNode
  /** The page's buttons, on the right. */
  children?: React.ReactNode
}

/* 44px, like the `SidebarHeader` beside it: the two bottom borders meet. */
function PageHeader({
  leading,
  icon,
  title,
  about,
  className,
  children,
  ...props
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        "@container/page-header h-11 min-w-0 shrink-0 border-b bg-background text-sm",
        className,
      )}
      {...props}
    >
      <div className="flex h-full min-w-0 items-center gap-2 pr-[11.5px] pl-4">
        {leading}
        {icon}
        <h1 className="min-w-0 truncate font-medium">{title}</h1>
        <p className="min-w-0 flex-1 truncate text-muted-foreground @max-xl/page-header:invisible">
          {about}
        </p>
        {children && (
          <div
            data-slot="page-header-actions"
            className="flex shrink-0 items-center gap-1"
          >
            {children}
          </div>
        )}
      </div>
    </header>
  )
}

export type { PageHeaderProps }
export { PageHeader }
