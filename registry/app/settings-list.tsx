import { cn } from "cn"
import type * as React from "react"

function SettingsList({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="settings-list"
      className={cn("w-full min-w-0 divide-y rounded-xl border", className)}
      {...props}
    />
  )
}

type SettingsRowProps = React.ComponentProps<"li"> & {
  label: React.ReactNode
  description?: React.ReactNode
  /** A Tabler icon or a logo, 18px. Decorative: the label says it. */
  icon?: React.ReactNode
}

/* `children` is the control on the right; it drops below the text when both don't fit. */
function SettingsRow({
  label,
  description,
  icon,
  className,
  children,
  ...props
}: SettingsRowProps) {
  return (
    <li
      data-slot="settings-row"
      className={cn(
        "flex min-h-16 flex-wrap items-center gap-3 px-4 py-3 text-sm",
        className,
      )}
      {...props}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          className="shrink-0 text-icon [&>svg:not([class*='size-'])]:size-4.5"
        >
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-[1_1_11rem] flex-col">
        <span className="font-medium break-words">{label}</span>
        {description !== undefined && (
          <span className="text-pretty break-words text-muted-foreground">
            {description}
          </span>
        )}
      </div>
      {children}
    </li>
  )
}

export type { SettingsRowProps }
export { SettingsList, SettingsRow }
