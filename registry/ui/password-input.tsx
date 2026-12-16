"use client"

import { IconEye, IconEyeOff } from "@tabler/icons-react"
import {
  PasswordInputControl as PasswordInputControlPrimitive,
  PasswordInput as PasswordInputPrimitive,
  PasswordInputToggle as PasswordInputTogglePrimitive,
} from "@ui-sdk/react/password-input"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* The box is the root: the border and the ring follow the focus of the field inside, as in InputGroup. */
const passwordInputBase =
  "flex h-9 w-full min-w-0 items-center rounded-lg border border-input bg-transparent shadow-xs transition-[color,box-shadow] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring has-[input[aria-invalid=true]]:border-destructive has-[input[data-invalid]]:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted dark:bg-input/30"

/* Without children, the field and the show button: inside a Field, the label names the field. */
function PasswordInput({
  className,
  children,
  ...props
}: React.ComponentProps<typeof PasswordInputPrimitive>) {
  return (
    <PasswordInputPrimitive
      className={partClass(passwordInputBase, className)}
      {...props}
    >
      {children ?? (
        <>
          <PasswordInputControl />
          <PasswordInputToggle />
        </>
      )}
    </PasswordInputPrimitive>
  )
}

function PasswordInputControl({
  className,
  ...props
}: React.ComponentProps<typeof PasswordInputControlPrimitive>) {
  return (
    <PasswordInputControlPrimitive
      className={partClass(
        "h-full min-w-0 flex-1 rounded-[inherit] bg-transparent px-3 text-base outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        className,
      )}
      {...props}
    />
  )
}

/* The name stays the same in both states: `aria-pressed` says whether the password shows. */
function PasswordInputToggle({
  className,
  children,
  "aria-label": label = "Show password",
  ...props
}: React.ComponentProps<typeof PasswordInputTogglePrimitive>) {
  return (
    <PasswordInputTogglePrimitive
      aria-label={label}
      className={partClass(
        "me-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:pointer-events-none [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.visible ? (
            <IconEyeOff aria-hidden="true" />
          ) : (
            <IconEye aria-hidden="true" />
          ))}
    </PasswordInputTogglePrimitive>
  )
}

export { PasswordInput, PasswordInputControl, PasswordInputToggle }
