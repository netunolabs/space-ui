import { IconCheck, IconChevronDown } from "@tabler/icons-react"
import {
  Select,
  SelectClear,
  SelectContent as SelectContentPrimitive,
  SelectEmpty,
  SelectGroupLabel as SelectGroupLabelPrimitive,
  SelectGroup as SelectGroupPrimitive,
  SelectInput as SelectInputPrimitive,
  SelectItemIndicator,
  SelectItem as SelectItemPrimitive,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectSeparator as SelectSeparatorPrimitive,
  SelectTrigger as SelectTriggerPrimitive,
  SelectValue as SelectValuePrimitive,
} from "@ui-sdk/react/select"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* `Select` (the root) renders no element: the style goes on the trigger and the popup. */

const triggerBase =
  "flex w-fit min-w-40 items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50 data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"

function SelectTrigger({
  className,
  children,
  size = "default",
  ...props
}: React.ComponentProps<typeof SelectTriggerPrimitive> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectTriggerPrimitive
      data-size={size}
      className={partClass(triggerBase, className)}
      {...props}
    >
      {typeof children === "function" ? (
        children
      ) : (
        <>
          {children ?? <SelectValue />}
          <IconChevronDown aria-hidden="true" className="opacity-50" />
        </>
      )}
    </SelectTriggerPrimitive>
  )
}

function SelectValue(props: React.ComponentProps<typeof SelectValuePrimitive>) {
  return <SelectValuePrimitive {...props} />
}

const contentBase =
  "relative z-50 max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none"

function SelectContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof SelectContentPrimitive>) {
  return (
    <SelectContentPrimitive
      sideOffset={sideOffset}
      className={partClass(contentBase, className)}
      {...props}
    />
  )
}

const itemBase =
  "relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 ps-2 pe-8 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"

function SelectItem<T = string>({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectItemPrimitive<T>>) {
  return (
    <SelectItemPrimitive<T>
      className={partClass(itemBase, className)}
      {...props}
    >
      {typeof children === "function" ? (
        children
      ) : (
        <>
          {children}
          <SelectItemIndicator className="absolute end-2 flex size-3.5 items-center justify-center">
            <IconCheck aria-hidden="true" className="text-current" />
          </SelectItemIndicator>
        </>
      )}
    </SelectItemPrimitive>
  )
}

function SelectGroup(props: React.ComponentProps<typeof SelectGroupPrimitive>) {
  return <SelectGroupPrimitive {...props} />
}

function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupLabelPrimitive>) {
  return (
    <SelectGroupLabelPrimitive
      className={partClass(
        "px-2 py-1.5 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectSeparatorPrimitive>) {
  return (
    <SelectSeparatorPrimitive
      className={partClass(
        "pointer-events-none -mx-1 my-1 h-px bg-border",
        className,
      )}
      {...props}
    />
  )
}

function SelectInput({
  className,
  ...props
}: React.ComponentProps<typeof SelectInputPrimitive>) {
  return (
    <SelectInputPrimitive
      className={partClass(
        "mb-1 h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring",
        className,
      )}
      {...props}
    />
  )
}

export {
  Select,
  SelectClear,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
