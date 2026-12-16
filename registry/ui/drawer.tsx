"use client"

import {
  DrawerBackdrop as DrawerBackdropPrimitive,
  DrawerClose as DrawerClosePrimitive,
  DrawerContent as DrawerContentPrimitive,
  DrawerDescription as DrawerDescriptionPrimitive,
  DrawerHandle as DrawerHandlePrimitive,
  Drawer as DrawerPrimitive,
  DrawerTitle as DrawerTitlePrimitive,
  DrawerTrigger as DrawerTriggerPrimitive,
} from "@ui-sdk/react/drawer"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* The sheet's position and `translate` and the backdrop's opacity come from the ui-sdk: here only size, surface and corners. */

const Drawer = DrawerPrimitive
const DrawerTrigger = DrawerTriggerPrimitive
const DrawerClose = DrawerClosePrimitive

const grip = "h-1 w-9 rounded-full bg-input"

const gripBox = "mx-auto -my-2 grid h-6 w-12 shrink-0 place-items-center"

function DrawerBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DrawerBackdropPrimitive>) {
  return (
    <DrawerBackdropPrimitive
      className={partClass("bg-backdrop", className)}
      {...props}
    />
  )
}

const contentBase =
  "flex flex-col gap-4 overflow-y-auto overscroll-contain bg-background p-4 text-foreground shadow-popover outline-none data-[side=bottom]:max-h-[calc(100dvh-3rem)] data-[side=bottom]:w-full data-[side=bottom]:rounded-t-xl data-[side=bottom]:pb-[max(1rem,env(safe-area-inset-bottom))] data-[side=left]:h-full data-[side=left]:w-[min(85vw,24rem)] data-[side=right]:h-full data-[side=right]:w-[min(85vw,24rem)] data-[side=top]:max-h-[calc(100dvh-3rem)] data-[side=top]:w-full data-[side=top]:rounded-b-xl data-[side=top]:pt-[max(1rem,env(safe-area-inset-top))]"

type DrawerContentProps<Payload = unknown> = React.ComponentProps<
  typeof DrawerContentPrimitive<Payload>
> & {
  /** Includes the `DrawerBackdrop`. Default: yes. */
  showBackdrop?: boolean
  /** The small bar at the top of the bottom sheet, visual only. With snap points, use `DrawerHandle` instead. */
  showGrip?: boolean
}

function DrawerContent<Payload = unknown>({
  className,
  children,
  showBackdrop = true,
  showGrip = true,
  ...props
}: DrawerContentProps<Payload>) {
  return (
    <>
      {showBackdrop && <DrawerBackdrop />}
      <DrawerContentPrimitive<Payload>
        className={partClass(contentBase, className)}
        {...props}
      >
        {(state) => (
          <>
            {showGrip && state.side === "bottom" && (
              <span
                aria-hidden="true"
                data-slot="drawer-grip"
                className={gripBox}
              >
                <span className={grip} />
              </span>
            )}
            {typeof children === "function" ? children(state) : children}
          </>
        )}
      </DrawerContentPrimitive>
    </>
  )
}

/* The small bar's button: a click moves to the next snap point, and the arrows, Home and End pick one. */
function DrawerHandle({
  className,
  children,
  "aria-label": label = "Resize",
  ...props
}: React.ComponentProps<typeof DrawerHandlePrimitive>) {
  return (
    <DrawerHandlePrimitive
      aria-label={label}
      className={partClass(
        cn(
          gripBox,
          "cursor-grab touch-none rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <span aria-hidden="true" className={grip} />}
    </DrawerHandlePrimitive>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerTitlePrimitive>) {
  return (
    <DrawerTitlePrimitive
      className={partClass("text-base leading-tight font-semibold", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerDescriptionPrimitive>) {
  return (
    <DrawerDescriptionPrimitive
      className={partClass("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
}
