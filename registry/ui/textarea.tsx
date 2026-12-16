import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* What grows with the text is ui-sdk's `autoResize` (between `min-h-16` and
   `max-h-64`), not shadcn's `field-sizing-content`. */

const textareaBase =
  "flex min-h-16 max-h-64 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-invalid:border-destructive md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40"

function Textarea({
  className,
  ...props
}: React.ComponentProps<typeof TextareaPrimitive>) {
  return (
    <TextareaPrimitive
      className={partClass(textareaBase, className)}
      {...props}
    />
  )
}

export { Textarea }
