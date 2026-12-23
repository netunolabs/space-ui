"use client"

import { IconCheck } from "@tabler/icons-react"
import {
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
  Radio as RadioPrimitive,
} from "@ui-sdk/react/radio"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* `neutral` is the chat look: the selected circle in `--foreground`, with a check in place of the dot. */
type RadioVariant = "default" | "neutral"

const radioBase =
  "peer inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-input shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-invalid:border-destructive dark:bg-input/30 dark:aria-invalid:ring-destructive/40"

const radioChecked: Record<RadioVariant, string> = {
  default:
    "data-checked:border-emphasis data-checked:bg-emphasis data-checked:text-emphasis-foreground",
  neutral:
    "data-checked:border-foreground data-checked:bg-foreground data-checked:text-background",
}

const indicatorMotion =
  "transition-[opacity,scale] duration-150 data-ending-style:scale-50 data-ending-style:opacity-0 data-starting-style:scale-50 data-starting-style:opacity-0 motion-reduce:transition-none"

function RadioMark({ variant }: { variant: RadioVariant }) {
  if (variant === "neutral")
    return (
      <RadioIndicator
        className={cn("grid place-items-center", indicatorMotion)}
      >
        <IconCheck aria-hidden="true" stroke={2.5} className="size-3" />
      </RadioIndicator>
    )
  return (
    <RadioIndicator
      className={cn("size-1.5 rounded-full bg-current", indicatorMotion)}
    />
  )
}

function RadioGroup<T extends string = string>({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive<T>>) {
  return (
    <RadioGroupPrimitive<T>
      className={partClass("grid gap-3", className)}
      {...props}
    />
  )
}

type RadioProps = React.ComponentProps<typeof RadioPrimitive> & {
  variant?: RadioVariant
}

function Radio({
  className,
  children,
  variant = "default",
  ...props
}: RadioProps) {
  return (
    <RadioPrimitive
      data-variant={variant}
      className={partClass(cn(radioBase, radioChecked[variant]), className)}
      {...props}
    >
      {children ?? <RadioMark variant={variant} />}
    </RadioPrimitive>
  )
}

const optionBase =
  "group/radio-option flex w-full cursor-default items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm leading-5 outline-none select-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring data-checked:bg-state-active data-checked:hover:bg-state-active data-disabled:pointer-events-none data-disabled:opacity-50"

const markBase =
  "my-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background transition-[color,background-color,border-color] dark:bg-input/30"

const markChecked: Record<RadioVariant, string> = {
  default:
    "group-data-checked/radio-option:border-emphasis group-data-checked/radio-option:bg-emphasis group-data-checked/radio-option:text-emphasis-foreground",
  neutral:
    "group-data-checked/radio-option:border-foreground group-data-checked/radio-option:bg-foreground group-data-checked/radio-option:text-background",
}

type RadioOptionProps = RadioProps & {
  /** Shows the circle before the content. Default: yes. */
  indicator?: boolean
}

/* The whole row is the radio: the content becomes its name, and the circle is only visual. */
function RadioOption({
  className,
  children,
  variant = "default",
  indicator = true,
  ...props
}: RadioOptionProps) {
  return (
    <RadioPrimitive
      data-variant={variant}
      className={partClass(optionBase, className)}
      {...props}
    >
      {(state) => (
        <>
          {indicator && (
            <span
              aria-hidden="true"
              data-slot="radio-option-mark"
              className={cn(markBase, markChecked[variant])}
            >
              <RadioMark variant={variant} />
            </span>
          )}
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </RadioPrimitive>
  )
}

export { Radio, RadioGroup, RadioIndicator, RadioOption }
