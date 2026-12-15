import { IconX } from "@tabler/icons-react"
import {
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
  Input as InputPrimitive,
} from "@ui-sdk/react/input"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* Inválido lê `aria-invalid` e `data-invalid`: dentro de um `Field`, o ui-sdk
   marca os dois depois de um envio que falha. */

const inputBase =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-invalid:border-destructive md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40"

function Input({
  className,
  ...props
}: React.ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive className={partClass(inputBase, className)} {...props} />
  )
}

/* Dentro do grupo, a borda e o anel passam do input para o grupo. */
const inputGroupBase =
  "flex h-9 w-full min-w-0 items-center rounded-lg border border-input bg-transparent shadow-xs transition-[color,box-shadow] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring has-[input[aria-invalid=true]]:border-destructive data-disabled:opacity-50 dark:bg-input/30 *:data-[slot=input]:h-full *:data-[slot=input]:rounded-none *:data-[slot=input]:border-0 *:data-[slot=input]:bg-transparent *:data-[slot=input]:shadow-none *:data-[slot=input]:ring-0 has-[>svg:first-child]:ps-3 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground"

function InputGroup({
  className,
  ...props
}: React.ComponentProps<typeof InputGroupPrimitive>) {
  return (
    <InputGroupPrimitive
      className={partClass(inputGroupBase, className)}
      {...props}
    />
  )
}

const inputClearBase =
  "me-1.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring [&_svg]:size-3.5"

function InputClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof InputClearPrimitive>) {
  return (
    <InputClearPrimitive
      className={partClass(inputClearBase, className)}
      {...props}
    >
      {children ?? <IconX aria-hidden="true" />}
    </InputClearPrimitive>
  )
}

export { Input, InputClear, InputGroup }
