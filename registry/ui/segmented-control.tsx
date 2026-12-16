"use client"

import {
  SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
  SegmentedControlItem as SegmentedControlItemPrimitive,
  SegmentedControl as SegmentedControlPrimitive,
} from "@ui-sdk/react/segmented-control"
import { cva } from "class-variance-authority"
import * as React from "react"

import { partClass } from "@/lib/part-class"

/* `compact` is the trackless segmented control of the chat headers: 28px, 13px and the chosen one in `--state-active`. */
type SegmentedControlSize = "default" | "compact"

const SizeContext = React.createContext<SegmentedControlSize>("default")

const rootVariants = cva(
  "relative isolate inline-flex w-fit items-center text-muted-foreground data-disabled:opacity-50 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      size: {
        default:
          "rounded-lg bg-muted p-[3px] data-[orientation=horizontal]:h-9",
        compact: "gap-0.5 data-[orientation=horizontal]:h-7",
      },
    },
  },
)

const itemVariants = cva(
  "inline-flex h-full flex-1 cursor-default items-center justify-center gap-1.5 border border-transparent whitespace-nowrap transition-colors outline-none select-none hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring data-checked:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      size: {
        default:
          "rounded-md px-3 py-1 text-sm font-medium [&_svg:not([class*='size-'])]:size-4",
        compact:
          "rounded-lg px-2 text-[13px] font-normal [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
  },
)

const indicatorVariants = cva(
  "absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) transition-[top,left,width,height] duration-200 motion-reduce:transition-none",
  {
    variants: {
      size: {
        default:
          "rounded-md bg-background shadow-sm dark:border dark:border-input dark:bg-input/30",
        compact: "rounded-lg bg-state-active",
      },
    },
  },
)

type SegmentedControlProps<T extends string> = React.ComponentProps<
  typeof SegmentedControlPrimitive<T>
> & { size?: SegmentedControlSize }

function SegmentedControl<T extends string = string>({
  className,
  children,
  size = "default",
  ...props
}: SegmentedControlProps<T>) {
  return (
    <SizeContext.Provider value={size}>
      <SegmentedControlPrimitive<T>
        data-size={size}
        className={partClass(rootVariants({ size }), className)}
        {...props}
      >
        {typeof children === "function" ? (
          children
        ) : (
          <>
            <SegmentedControlIndicator />
            {children}
          </>
        )}
      </SegmentedControlPrimitive>
    </SizeContext.Provider>
  )
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlItemPrimitive>) {
  const size = React.useContext(SizeContext)
  return (
    <SegmentedControlItemPrimitive
      className={partClass(itemVariants({ size }), className)}
      {...props}
    />
  )
}

function SegmentedControlIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPrimitive>) {
  const size = React.useContext(SizeContext)
  return (
    <SegmentedControlIndicatorPrimitive
      className={partClass(indicatorVariants({ size }), className)}
      {...props}
    />
  )
}

export type { SegmentedControlProps }
export { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem }
