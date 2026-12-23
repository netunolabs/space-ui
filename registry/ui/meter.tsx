"use client"

import * as MeterPrimitive from "@ui-sdk/react/meter"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

function Meter({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.Meter>) {
  return (
    <MeterPrimitive.Meter
      className={partClass(
        "grid w-full grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-2",
        className,
      )}
      {...props}
    />
  )
}

function MeterLabel({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.MeterLabel>) {
  return (
    <MeterPrimitive.MeterLabel
      className={partClass("text-sm font-medium", className)}
      {...props}
    />
  )
}

function MeterValue({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.MeterValue>) {
  return (
    <MeterPrimitive.MeterValue
      className={partClass(
        "text-right text-sm text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

function MeterTrack({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.MeterTrack>) {
  return (
    <MeterPrimitive.MeterTrack
      className={partClass(
        "col-span-2 h-2 w-full overflow-hidden rounded-full bg-secondary",
        className,
      )}
      {...props}
    />
  )
}

/* The Meter has no state attribute: `percent` only reaches a `className` function. */
function MeterIndicator({
  className,
  alertAt = 90,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.MeterIndicator> & {
  /** The percent from which the bar turns red. */
  alertAt?: number
}) {
  return (
    <MeterPrimitive.MeterIndicator
      className={(state) =>
        cn(
          "h-full rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
          state.percent >= alertAt ? "bg-destructive" : "bg-emphasis",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  )
}

export { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue }
