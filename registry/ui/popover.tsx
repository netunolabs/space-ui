"use client"

import {
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  Popover as PopoverPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/react/popover"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

const Popover = PopoverPrimitive
const PopoverTrigger = PopoverTriggerPrimitive
const PopoverClose = PopoverClosePrimitive

/* `m-0` undoes the automatic margin that the browser gives to `[popover]` elements. */
function PopoverContent<Payload = unknown>({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof PopoverContentPrimitive<Payload>>) {
  return (
    <PopoverContentPrimitive<Payload>
      sideOffset={sideOffset}
      className={partClass(
        "m-0 flex max-h-(--available-height) w-72 flex-col gap-2 overflow-y-auto rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-md outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: React.ComponentProps<typeof PopoverTitlePrimitive>) {
  return (
    <PopoverTitlePrimitive
      className={partClass("font-medium leading-none", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof PopoverDescriptionPrimitive>) {
  return (
    <PopoverDescriptionPrimitive
      className={partClass("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
}
