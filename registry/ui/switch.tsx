import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* Ligado, o polegar é branco nos dois temas para contrastar com a Aurora. */

const switchBase =
  "peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none motion-reduce:transition-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:ring-[3px] data-invalid:ring-destructive/30 dark:data-unchecked:bg-input/80"

function Switch({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive>) {
  return (
    <SwitchPrimitive className={partClass(switchBase, className)} {...props}>
      {children ?? (
        <SwitchThumb className="pointer-events-none block size-4 rounded-full bg-background ring-0 transition-transform motion-reduce:transition-none data-checked:translate-x-[calc(100%-2px)] data-checked:bg-white data-unchecked:translate-x-0 rtl:data-checked:-translate-x-[calc(100%-2px)] dark:data-unchecked:bg-foreground" />
      )}
    </SwitchPrimitive>
  )
}

export { Switch, SwitchThumb }
