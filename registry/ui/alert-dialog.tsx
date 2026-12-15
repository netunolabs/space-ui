"use client"

import {
  AlertDialogBackdrop as AlertDialogBackdropPrimitive,
  AlertDialogClose as AlertDialogClosePrimitive,
  AlertDialogContent as AlertDialogContentPrimitive,
  AlertDialogDescription as AlertDialogDescriptionPrimitive,
  AlertDialog as AlertDialogPrimitive,
  AlertDialogTitle as AlertDialogTitlePrimitive,
  AlertDialogTrigger as AlertDialogTriggerPrimitive,
  type ConfirmOptions,
  confirm,
  createConfirm,
} from "@ui-sdk/react/alert-dialog"
import type { VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"
import { partClass } from "@/lib/part-class"
import { buttonVariants } from "./button"

const AlertDialog = AlertDialogPrimitive
const AlertDialogTrigger = AlertDialogTriggerPrimitive

function AlertDialogBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogBackdropPrimitive>) {
  return (
    <AlertDialogBackdropPrimitive
      className={partClass(
        "fixed inset-0 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogContent<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogContentPrimitive<Payload>>) {
  return (
    <>
      <AlertDialogBackdrop />
      <AlertDialogContentPrimitive<Payload>
        className={partClass(
          "fixed inset-0 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100%-2rem))] gap-4 overflow-y-auto rounded-xl border bg-background p-6 text-foreground shadow-lg outline-none transition-[opacity,scale] duration-200 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none",
          className,
        )}
        {...props}
      />
    </>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogTitlePrimitive>) {
  return (
    <AlertDialogTitlePrimitive
      className={partClass("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogDescriptionPrimitive>) {
  return (
    <AlertDialogDescriptionPrimitive
      className={partClass("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

type AlertDialogCloseProps = React.ComponentProps<
  typeof AlertDialogClosePrimitive
> &
  Pick<VariantProps<typeof buttonVariants>, "variant">

/* O botão que concorda. Já vem com `value="confirm"`. */
function AlertDialogAction({
  className,
  variant = "default",
  ...props
}: AlertDialogCloseProps) {
  return (
    <AlertDialogClosePrimitive
      value="confirm"
      className={partClass(buttonVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  ...props
}: AlertDialogCloseProps) {
  return (
    <AlertDialogClosePrimitive
      className={partClass(buttonVariants({ variant }), className)}
      {...props}
    />
  )
}

/*
  O alert dialog do `confirm()` compartilhado, com o visual da marca. Monte uma
  vez perto da raiz do app (ao lado do `<Toaster />`).
*/
function ConfirmDialog() {
  return (
    <AlertDialog controller={confirm.controller}>
      <AlertDialogContent<ConfirmOptions>>
        {(state) => (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>{state.payload?.title}</AlertDialogTitle>
              {state.payload?.description && (
                <AlertDialogDescription>
                  {state.payload.description}
                </AlertDialogDescription>
              )}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                {state.payload?.cancelLabel ?? "Cancelar"}
              </AlertDialogCancel>
              <AlertDialogAction>
                {state.payload?.confirmLabel ?? "Confirmar"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBackdrop,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  ConfirmDialog,
  confirm,
  createConfirm,
}
