import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

function Separator({
  className,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive>) {
  return (
    <SeparatorPrimitive
      className={partClass(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  )
}

/* The text already says that the two sides are apart, so the lines are only decoration. */
function SeparatorLabel({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="separator-label"
      className={cn(
        "flex w-full items-center gap-4 text-[13px] text-faint-foreground",
        className,
      )}
      {...props}
    >
      <Separator decorative className="min-w-0 flex-1" />
      {children}
      <Separator decorative className="min-w-0 flex-1" />
    </div>
  )
}

export { Separator, SeparatorLabel }
