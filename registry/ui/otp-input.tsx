"use client"

import { IconMinus } from "@tabler/icons-react"
import {
  createOTPInputController,
  type OTPInputController,
  OTPInputGroup as OTPInputGroupPrimitive,
  OTPInput as OTPInputPrimitive,
  OTPInputSeparator as OTPInputSeparatorPrimitive,
  OTPInputSlot as OTPInputSlotPrimitive,
} from "@ui-sdk/react/otp-input"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* Without children, one group with a slot per character of `maxLength`. */
function OTPInput({
  className,
  children,
  maxLength = 6,
  ...props
}: React.ComponentProps<typeof OTPInputPrimitive>) {
  return (
    <OTPInputPrimitive
      maxLength={maxLength}
      className={partClass(
        "group/otp relative flex w-full items-center gap-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children ?? (
        <OTPInputGroup>
          {Array.from({ length: maxLength }, (_, index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      )}
    </OTPInputPrimitive>
  )
}

function OTPInputGroup({
  className,
  ...props
}: React.ComponentProps<typeof OTPInputGroupPrimitive>) {
  return (
    <OTPInputGroupPrimitive
      className={partClass("flex min-w-0 flex-1 gap-2", className)}
      {...props}
    />
  )
}

/* `aria-invalid` lands on the only real input, a sibling of the slots: they read it through the root. */
const slotBase =
  "relative flex h-12 min-w-0 flex-1 items-center justify-center rounded-lg border border-input bg-transparent font-mono text-xl font-medium shadow-xs transition-[color,box-shadow,border-color] group-has-[input[aria-invalid=true]]/otp:border-destructive group-has-[input:read-only]/otp:bg-muted data-active:z-1 data-active:border-ring data-active:ring-[3px] data-active:ring-ring motion-reduce:transition-none dark:bg-input/30 data-fake-caret:after:h-5 data-fake-caret:after:w-px data-fake-caret:after:animate-blink data-fake-caret:after:bg-foreground motion-reduce:data-fake-caret:after:animate-none"

function OTPInputSlot({
  className,
  ...props
}: React.ComponentProps<typeof OTPInputSlotPrimitive>) {
  return (
    <OTPInputSlotPrimitive
      className={partClass(slotBase, className)}
      {...props}
    />
  )
}

function OTPInputSeparator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof OTPInputSeparatorPrimitive>) {
  return (
    <OTPInputSeparatorPrimitive
      className={partClass(
        "flex shrink-0 items-center text-muted-foreground [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <IconMinus aria-hidden="true" />}
    </OTPInputSeparatorPrimitive>
  )
}

export type { OTPInputController }
export {
  createOTPInputController,
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
}
