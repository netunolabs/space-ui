"use client"

import { IconX } from "@tabler/icons-react"
import {
  DialogBackdrop as DialogBackdropPrimitive,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  Dialog as DialogPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
} from "@ui-sdk/react/dialog"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

import { defineText, useKitText } from "./kit-text"

const dialogText = defineText({ close: "Close" })

/* No Portal: the content opens in the browser's top layer, so the panel is
   `fixed inset-0 m-auto h-fit` and needs no z-index. */

const Dialog = DialogPrimitive
const DialogTrigger = DialogTriggerPrimitive
const DialogClose = DialogClosePrimitive

function DialogBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DialogBackdropPrimitive>) {
  return (
    <DialogBackdropPrimitive
      className={partClass(
        "fixed inset-0 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

type DialogContentProps<Payload = unknown> = React.ComponentProps<
  typeof DialogContentPrimitive<Payload>
> & {
  /** Shows the X in the corner. Default: yes. */
  showCloseButton?: boolean
  /** Includes the `DialogBackdrop`. Default: yes. */
  showBackdrop?: boolean
}

function DialogContent<Payload = unknown>({
  className,
  children,
  showCloseButton = true,
  showBackdrop = true,
  ...props
}: DialogContentProps<Payload>) {
  const words = useKitText(dialogText)
  return (
    <>
      {showBackdrop && <DialogBackdrop />}
      <DialogContentPrimitive<Payload>
        className={partClass(
          "fixed inset-0 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] gap-4 overflow-y-auto overscroll-contain rounded-xl border bg-background p-6 text-foreground shadow-lg outline-none transition-[opacity,scale,translate] duration-200 ease-out data-ending-style:translate-y-2 data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none",
          className,
        )}
        {...props}
      >
        {(state) => (
          <>
            {typeof children === "function" ? children(state) : children}
            {showCloseButton && (
              <DialogClosePrimitive
                aria-label={words.close}
                className="absolute top-4 right-4 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-70 transition-opacity outline-none hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring [&_svg]:size-4"
              >
                <IconX aria-hidden="true" />
              </DialogClosePrimitive>
            )}
          </>
        )}
      </DialogContentPrimitive>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogTitlePrimitive>) {
  return (
    <DialogTitlePrimitive
      className={partClass("text-lg leading-none font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPrimitive>) {
  return (
    <DialogDescriptionPrimitive
      className={partClass("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  dialogText,
}
