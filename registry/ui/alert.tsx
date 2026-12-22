import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
} from "@tabler/icons-react"
import { cva } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

type AlertVariant = "default" | "info" | "success" | "warning" | "danger"

const alertVariants = cva(
  "flex w-full items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm text-foreground",
  {
    variants: {
      variant: {
        default: "bg-surface-recessed [&>svg]:text-icon",
        info: "border-status-info/25 bg-status-info/12 [&>svg]:text-status-info-text",
        success:
          "border-status-success/25 bg-status-success/12 [&>svg]:text-status-success-text",
        warning:
          "border-status-warning/25 bg-status-warning/12 [&>svg]:text-status-warning-text",
        danger:
          "border-status-danger/25 bg-status-danger/12 [&>svg]:text-status-danger-text",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

const icons: Record<AlertVariant, React.ReactNode> = {
  default: null,
  info: <IconInfoCircle aria-hidden="true" />,
  success: <IconCircleCheck aria-hidden="true" />,
  warning: <IconAlertTriangle aria-hidden="true" />,
  danger: <IconAlertCircle aria-hidden="true" />,
}

type AlertProps = React.ComponentProps<"div"> & {
  variant?: AlertVariant
  /** Replaces the icon of the variant; `null` removes it. */
  icon?: React.ReactNode
}

function Alert({
  className,
  variant = "default",
  icon = icons[variant],
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      data-slot="alert"
      data-variant={variant}
      className={cn(
        alertVariants({ variant }),
        "[&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {icon}
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-pretty [&_a]:underline [&_a]:underline-offset-4",
        className,
      )}
      {...props}
    />
  )
}

export type { AlertProps, AlertVariant }
export { Alert, AlertDescription, AlertTitle }
