import { cn } from "cn"
import type * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"

type ReplySummaryProps = Omit<
  ButtonProps,
  "children" | "size" | "variant" | "className"
> & {
  /** Who replied, at 20px, up to three or four. */
  avatars?: React.ReactNode
  /** The count in words: "3 replies". */
  label: string
  /** After the count, fainter: "last one 5 min ago". */
  detail?: React.ReactNode
  className?: string
}

/* Below a message: one line with who replied and how many times, which opens the replies. */
function ReplySummary({
  avatars,
  label,
  detail,
  className,
  ...props
}: ReplySummaryProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="compact"
      data-clipboard-ignore=""
      className={cn(
        "mt-1 -ml-1.5 max-w-full gap-2 px-1.5 text-xs font-normal",
        className,
      )}
      {...props}
    >
      {avatars && <span className="flex shrink-0 gap-0.5">{avatars}</span>}
      <span className="shrink-0 font-medium">{label}</span>
      {detail && (
        <span className="min-w-0 truncate text-muted-foreground tabular-nums">
          {detail}
        </span>
      )}
    </Button>
  )
}

export type { ReplySummaryProps }
export { ReplySummary }
