"use client"

import {
  SliderControl as SliderControlPrimitive,
  SliderIndicator as SliderIndicatorPrimitive,
  Slider as SliderPrimitive,
  SliderThumb as SliderThumbPrimitive,
  SliderTrack as SliderTrackPrimitive,
  SliderValue as SliderValuePrimitive,
} from "@ui-sdk/react/slider"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

type ThumbLabels = {
  /** The name of each thumb, in order, such as "Minimum price" and "Maximum price". In a Field, the label names the only one. */
  thumbLabels?: string[]
}

type SliderProps<Value extends number | number[]> = React.ComponentProps<
  typeof SliderPrimitive<Value>
> &
  ThumbLabels

/* Without children, it builds the control with one thumb per number in the value. */
function Slider<Value extends number | number[] = number | number[]>({
  className,
  children,
  thumbLabels,
  ...props
}: SliderProps<Value>) {
  return (
    <SliderPrimitive<Value>
      className={partClass(
        "grid w-full gap-2 data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-fit data-[orientation=vertical]:justify-items-center",
        className,
      )}
      {...props}
    >
      {children ?? <SliderControl thumbLabels={thumbLabels} />}
    </SliderPrimitive>
  )
}

type SliderControlProps = React.ComponentProps<typeof SliderControlPrimitive> &
  ThumbLabels

const thumbsOf = (value: number | number[]) =>
  Array.from({ length: Array.isArray(value) ? value.length : 1 }, (_, i) => i)

function SliderControl({
  className,
  children,
  thumbLabels,
  ...props
}: SliderControlProps) {
  return (
    <SliderControlPrimitive
      className={partClass(
        "flex h-5 w-full cursor-pointer items-center data-disabled:cursor-not-allowed data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-5 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      {children ??
        ((state) => (
          <SliderTrack>
            <SliderIndicator />
            {thumbsOf(state.value).map((index) => (
              <SliderThumb
                key={index}
                index={index}
                aria-label={thumbLabels?.[index]}
              />
            ))}
          </SliderTrack>
        ))}
    </SliderControlPrimitive>
  )
}

function SliderTrack({
  className,
  ...props
}: React.ComponentProps<typeof SliderTrackPrimitive>) {
  return (
    <SliderTrackPrimitive
      className={partClass(
        "h-1.5 w-full grow rounded-full bg-secondary data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-1.5",
        className,
      )}
      {...props}
    />
  )
}

function SliderIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SliderIndicatorPrimitive>) {
  return (
    <SliderIndicatorPrimitive
      className={partClass("rounded-full bg-emphasis", className)}
      {...props}
    />
  )
}

/* The focus is on the `<input type="range">` hidden inside the thumb: the ring comes from `has-focus-visible`. */
function SliderThumb({
  className,
  ...props
}: React.ComponentProps<typeof SliderThumbPrimitive>) {
  return (
    <SliderThumbPrimitive
      className={partClass(
        "block size-4 shrink-0 cursor-grab rounded-full border border-emphasis bg-white shadow-sm transition-[box-shadow] hover:ring-[3px] hover:ring-ring/30 has-focus-visible:ring-[3px] has-focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:hover:ring-0 data-dragging:cursor-grabbing data-dragging:ring-[3px] data-dragging:ring-ring/30 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function SliderValue({
  className,
  ...props
}: React.ComponentProps<typeof SliderValuePrimitive>) {
  return (
    <SliderValuePrimitive
      className={partClass(
        "text-sm text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

export {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
}
