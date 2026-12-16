"use client"

import * as TI from "@ui-sdk/react/time-input"
import { cn } from "cn"
import type * as React from "react"

/* Without children, ui-sdk renders the segments on its own: their style comes from
   a selector (`[data-slot=time-input-segment]`). */

function TimeInput({
  className,
  locale = "en-US",
  ...props
}: React.ComponentProps<typeof TI.TimeInput>) {
  const base = cn(
    "inline-flex h-9 w-fit min-w-0 items-center rounded-lg border border-input bg-background px-3 text-sm tabular-nums shadow-xs transition-[color,box-shadow]",
    "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring",
    "data-invalid:border-destructive data-invalid:ring-destructive/20",
    "data-disabled:pointer-events-none data-disabled:opacity-50",
    "[&_[data-slot=time-input-segment]]:rounded-sm [&_[data-slot=time-input-segment]]:px-0.5 [&_[data-slot=time-input-segment]]:outline-none",
    "[&_[data-slot=time-input-segment]:focus]:bg-accent [&_[data-slot=time-input-segment]:focus]:text-accent-foreground",
    "[&_[data-slot=time-input-segment][data-empty]]:text-muted-foreground",
    "[&_[data-slot=time-input-segment][data-type=literal]]:px-0 [&_[data-slot=time-input-segment][data-type=literal]]:text-muted-foreground",
  )
  return (
    <TI.TimeInput
      locale={locale}
      className={
        typeof className === "function"
          ? (state) => cn(base, className(state))
          : cn(base, className)
      }
      {...props}
    />
  )
}

export { TimeInput }
