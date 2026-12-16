"use client"

import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react"
import {
  CarouselContent as CarouselContentPrimitive,
  CarouselIndicatorGroup as CarouselIndicatorGroupPrimitive,
  CarouselIndicator as CarouselIndicatorPrimitive,
  CarouselItem as CarouselItemPrimitive,
  CarouselNext as CarouselNextPrimitive,
  CarouselPlayToggle as CarouselPlayTogglePrimitive,
  CarouselPrevious as CarouselPreviousPrimitive,
  Carousel as CarouselPrimitive,
  CarouselViewport as CarouselViewportPrimitive,
} from "@ui-sdk/react/carousel"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

import { buttonVariants } from "./button"

/* The buttons have no position: place them in line with the viewport or over it, with `absolute`. */

/* The ui-sdk describes the region as "carousel" and each slide as "slide"; only the `render` element can override it. */
function Carousel({
  className,
  render,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive>) {
  return (
    <CarouselPrimitive
      render={
        render ?? (
          // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the ui-sdk sets role="region" on this root when active
          <div aria-roledescription={props.disabled ? undefined : "carousel"} />
        )
      }
      className={partClass("group/carousel relative", className)}
      {...props}
    />
  )
}

function CarouselViewport({
  className,
  ...props
}: React.ComponentProps<typeof CarouselViewportPrimitive>) {
  return (
    <CarouselViewportPrimitive
      className={partClass(
        "min-w-0 outline-none [scrollbar-width:none] focus-visible:ring-[3px] focus-visible:ring-ring data-dragging:cursor-grabbing [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    />
  )
}

/* The space between slides is the `gap` here: with more than one at a time, subtract it from the slide width. */
function CarouselContent({
  className,
  ...props
}: React.ComponentProps<typeof CarouselContentPrimitive>) {
  return (
    <CarouselContentPrimitive
      className={partClass(
        "gap-4 data-[orientation=vertical]:h-full",
        className,
      )}
      {...props}
    />
  )
}

/* Unnamed, a slide is called "N of M". */
function CarouselItem({
  className,
  ...props
}: React.ComponentProps<typeof CarouselItemPrimitive>) {
  return (
    <CarouselItemPrimitive
      className={partClass("min-w-0 basis-full", className)}
      {...props}
    />
  )
}

const roundButton = cn(
  buttonVariants({ variant: "outline", size: "icon-sm" }),
  "rounded-full",
)

const stepButton = cn(
  roundButton,
  "group-data-[orientation=vertical]/carousel:[&_svg]:rotate-90",
)

function CarouselPrevious({
  className,
  children,
  "aria-label": label = "Previous slide",
  ...props
}: React.ComponentProps<typeof CarouselPreviousPrimitive>) {
  return (
    <CarouselPreviousPrimitive
      aria-label={label}
      className={partClass(stepButton, className)}
      {...props}
    >
      {children ?? <IconChevronLeft aria-hidden="true" />}
    </CarouselPreviousPrimitive>
  )
}

function CarouselNext({
  className,
  children,
  "aria-label": label = "Next slide",
  ...props
}: React.ComponentProps<typeof CarouselNextPrimitive>) {
  return (
    <CarouselNextPrimitive
      aria-label={label}
      className={partClass(stepButton, className)}
      {...props}
    >
      {children ?? <IconChevronRight aria-hidden="true" />}
    </CarouselNextPrimitive>
  )
}

function CarouselIndicatorGroup({
  className,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorGroupPrimitive>) {
  return (
    <CarouselIndicatorGroupPrimitive
      className={partClass(
        "flex items-center justify-center gap-0.5",
        className,
      )}
      {...props}
    />
  )
}

/* The dot is the `::after` of a 24px button, the minimum touch target; unnamed, it is called "Page N". */
function CarouselIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorPrimitive>) {
  return (
    <CarouselIndicatorPrimitive
      className={partClass(
        "grid size-6 place-items-center rounded-full outline-none after:size-2 after:rounded-full after:bg-input after:transition-colors hover:after:bg-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-selected:after:bg-foreground motion-reduce:after:transition-none",
        className,
      )}
      {...props}
    >
      {children ??
        ((state) => <span className="sr-only">Page {state.page || ""}</span>)}
    </CarouselIndicatorPrimitive>
  )
}

/* The name says what the click does: pause while rotating, rotate while stopped. */
function CarouselPlayToggle({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselPlayTogglePrimitive>) {
  return (
    <CarouselPlayTogglePrimitive
      className={partClass(roundButton, className)}
      {...props}
    >
      {children ??
        ((state) =>
          state.playing ? (
            <>
              <IconPlayerPauseFilled aria-hidden="true" />
              <span className="sr-only">Pause the rotation</span>
            </>
          ) : (
            <>
              <IconPlayerPlayFilled aria-hidden="true" />
              <span className="sr-only">Rotate the slides</span>
            </>
          ))}
    </CarouselPlayTogglePrimitive>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
}
