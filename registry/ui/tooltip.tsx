"use client"

import {
  TooltipContent as TooltipContentPrimitive,
  Tooltip as TooltipPrimitive,
  TooltipShortcut as TooltipShortcutPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
} from "@ui-sdk/react/tooltip"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

import { Kbd } from "./kbd"

/* The content is in the DOM from the start and names a trigger without text; on a
   trigger with text, it describes it. */

function Tooltip({
  delay = 300,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive>) {
  return <TooltipPrimitive delay={delay} {...props} />
}

const TooltipTrigger = TooltipTriggerPrimitive

function TooltipContent<Payload = unknown>({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof TooltipContentPrimitive<Payload>>) {
  return (
    <TooltipContentPrimitive<Payload>
      sideOffset={sideOffset}
      className={partClass(
        "m-0 flex w-fit max-w-xs items-center gap-2 rounded-md border-0 bg-foreground px-3 py-1.5 text-xs text-balance text-background origin-(--transform-origin) transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function TooltipShortcut({
  className,
  ...props
}: React.ComponentProps<typeof TooltipShortcutPrimitive>) {
  return (
    <TooltipShortcutPrimitive
      render={<Kbd variant="inverse" />}
      className={partClass("-my-0.5", className)}
      {...props}
    />
  )
}

export { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger }
