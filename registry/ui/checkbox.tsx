"use client"

import { IconCheck, IconMinus } from "@tabler/icons-react"
import {
  CheckboxGroup as CheckboxGroupPrimitive,
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from "@ui-sdk/react/checkbox"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* `neutral` é o visual do chat: marcado em `--foreground`, sem a Aurora. */
type CheckboxVariant = "default" | "neutral"

const checkboxBase =
  "peer inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input shadow-xs transition-shadow outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:ring-destructive/40"

const checkboxChecked: Record<CheckboxVariant, string> = {
  default:
    "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
  neutral:
    "data-checked:border-foreground data-checked:bg-foreground data-checked:text-background data-indeterminate:border-foreground data-indeterminate:bg-foreground data-indeterminate:text-background",
}

type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive> & {
  variant?: CheckboxVariant
}

function Checkbox({
  className,
  children,
  variant = "default",
  ...props
}: CheckboxProps) {
  return (
    <CheckboxPrimitive
      data-variant={variant}
      className={partClass(
        cn(checkboxBase, checkboxChecked[variant]),
        className,
      )}
      {...props}
    >
      {children ?? (
        <CheckboxIndicator className="grid place-content-center text-current [&_svg]:size-3.5">
          {(state) =>
            state.indeterminate ? (
              <IconMinus aria-hidden="true" />
            ) : (
              <IconCheck aria-hidden="true" />
            )
          }
        </CheckboxIndicator>
      )}
    </CheckboxPrimitive>
  )
}

function CheckboxGroup<T extends string = string>({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxGroupPrimitive<T>>) {
  return (
    <CheckboxGroupPrimitive<T>
      className={partClass("flex flex-col gap-3", className)}
      {...props}
    />
  )
}

export type { CheckboxProps }
export { Checkbox, CheckboxGroup, CheckboxIndicator }
