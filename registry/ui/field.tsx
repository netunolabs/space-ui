import {
  FieldControl as FieldControlPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldGroup as FieldGroupPrimitive,
  FieldLabel as FieldLabelPrimitive,
  FieldLegend as FieldLegendPrimitive,
  Field as FieldPrimitive,
  FieldSet as FieldSetPrimitive,
} from "@ui-sdk/react/field"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* O ui-sdk liga rótulo, descrição e erro ao controle de dentro; o erro vem da
   validação nativa e só aparece depois de um envio que falha. */

/* Um Checkbox, Switch ou Radio filho direto fica na linha do rótulo, e a descrição começa sob o texto dele. */
const fieldBase = cn(
  "group/field flex w-full flex-col gap-2 data-disabled:opacity-60",
  "has-[>[data-slot=checkbox]]:flex-row has-[>[data-slot=checkbox]]:flex-wrap has-[>[data-slot=checkbox]]:items-center has-[>[data-slot=checkbox]]:*:data-[slot=field-description]:basis-full has-[>[data-slot=checkbox]]:*:data-[slot=field-description]:ps-6",
  "has-[>[data-slot=switch]]:flex-row has-[>[data-slot=switch]]:flex-wrap has-[>[data-slot=switch]]:items-center has-[>[data-slot=switch]]:*:data-[slot=field-description]:basis-full has-[>[data-slot=switch]]:*:data-[slot=field-description]:ps-10",
  "has-[>[data-slot=radio]]:flex-row has-[>[data-slot=radio]]:flex-wrap has-[>[data-slot=radio]]:items-center has-[>[data-slot=radio]]:*:data-[slot=field-description]:basis-full has-[>[data-slot=radio]]:*:data-[slot=field-description]:ps-6",
)

function Field({
  className,
  ...props
}: React.ComponentProps<typeof FieldPrimitive>) {
  return (
    <FieldPrimitive className={partClass(fieldBase, className)} {...props} />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof FieldLabelPrimitive>) {
  return (
    <FieldLabelPrimitive
      className={partClass(
        "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:cursor-not-allowed data-invalid:text-status-danger-text",
        className,
      )}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof FieldDescriptionPrimitive>) {
  return (
    <FieldDescriptionPrimitive
      className={partClass(
        "text-sm text-muted-foreground [&_a]:underline [&_a]:decoration-primary [&_a]:underline-offset-4",
        className,
      )}
      {...props}
    />
  )
}

function FieldError({
  className,
  ...props
}: React.ComponentProps<typeof FieldErrorPrimitive>) {
  return (
    <FieldErrorPrimitive
      className={partClass("text-sm text-status-danger-text", className)}
      {...props}
    />
  )
}

/* Para um controle que o ui-sdk não tem (um `<select>` nativo, por exemplo).
   Um agente não consegue preencher um FieldControl: prefira os nossos. */
function FieldControl({
  className,
  ...props
}: React.ComponentProps<typeof FieldControlPrimitive>) {
  return (
    <FieldControlPrimitive
      className={partClass(
        "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring aria-invalid:border-destructive data-disabled:opacity-50 md:text-sm dark:bg-input/30",
        className,
      )}
      {...props}
    />
  )
}

function FieldSet({
  className,
  ...props
}: React.ComponentProps<typeof FieldSetPrimitive>) {
  return (
    <FieldSetPrimitive
      className={partClass(
        "flex flex-col gap-4 data-disabled:opacity-60",
        className,
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  ...props
}: React.ComponentProps<typeof FieldLegendPrimitive>) {
  return (
    <FieldLegendPrimitive
      className={partClass("mb-1 text-base font-medium", className)}
      {...props}
    />
  )
}

function FieldGroup({
  className,
  ...props
}: React.ComponentProps<typeof FieldGroupPrimitive>) {
  return (
    <FieldGroupPrimitive
      className={partClass("flex flex-col gap-5", className)}
      {...props}
    />
  )
}

export {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
}
