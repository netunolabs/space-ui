"use client"

import { IconCheck, IconChevronDown, IconX } from "@tabler/icons-react"
import * as CB from "@ui-sdk/react/combobox"
import { mergeProps } from "@ui-sdk/react/primitive"
import { cn } from "cn"
import * as React from "react"

import { partClass } from "@/lib/part-class"

const ControlContext = React.createContext<
  [HTMLElement | null, (el: HTMLElement | null) => void]
>([null, () => {}])

/* Guarda a caixa para o `ComboboxContent` se alinhar a ela, e não só ao input, que encolhe com os chips e os botões. */
function Combobox<T = string, Multiple extends boolean | undefined = false>(
  props: CB.ComboboxProps<T, Multiple>,
) {
  const control = React.useState<HTMLElement | null>(null)
  return (
    <ControlContext value={control}>
      <CB.Combobox<T, Multiple> {...props} />
    </ControlContext>
  )
}

const ComboboxValue = CB.ComboboxValue

function ComboboxLabel({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxLabel>) {
  return (
    <CB.ComboboxLabel
      className={partClass(
        "text-sm font-medium data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

/* A caixa: o input, os chips (se houver) e os botões ficam dentro dela. */
function ComboboxControl({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const [, setControl] = React.use(ControlContext)
  return (
    <div
      ref={mergeProps({ ref }, { ref: setControl }).ref}
      data-slot="combobox-control"
      className={cn(
        "flex min-h-9 w-full min-w-0 items-center gap-1 rounded-lg border border-input bg-background ps-3 pe-1 text-sm shadow-xs transition-[color,box-shadow]",
        "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring",
        "has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20",
        "has-[[data-slot=combobox-input][data-disabled]]:pointer-events-none has-[[data-slot=combobox-input][data-disabled]]:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxInput({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxInput>) {
  return (
    <CB.ComboboxInput
      className={partClass(
        "h-7 w-full min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

const iconButton =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:pointer-events-none [&_svg]:size-4"

function ComboboxTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CB.ComboboxTrigger>) {
  return (
    <CB.ComboboxTrigger
      className={partClass(
        cn(
          iconButton,
          "[&_svg]:transition-transform data-open:[&_svg]:rotate-180",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <IconChevronDown aria-hidden="true" />}
    </CB.ComboboxTrigger>
  )
}

function ComboboxClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CB.ComboboxClear>) {
  return (
    <CB.ComboboxClear className={partClass(iconButton, className)} {...props}>
      {children ?? <IconX aria-hidden="true" />}
    </CB.ComboboxClear>
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxChips>) {
  return (
    <CB.ComboboxChips
      className={partClass(
        "flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxChip<string>>) {
  return (
    <CB.ComboboxChip
      className={partClass(
        "inline-flex h-6 items-center gap-1 rounded-md bg-accent ps-2 pe-1 text-xs font-medium text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring data-disabled:pe-2",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxChipRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CB.ComboboxChipRemove>) {
  return (
    <CB.ComboboxChipRemove
      className={partClass(
        "inline-flex size-4 items-center justify-center rounded-sm opacity-60 outline-none hover:bg-foreground/10 hover:opacity-100 data-disabled:hidden [&_svg]:size-3",
        className,
      )}
      {...props}
    >
      {children ?? <IconX aria-hidden="true" />}
    </CB.ComboboxChipRemove>
  )
}

function ComboboxContent({
  className,
  sideOffset = 6,
  anchor,
  ...props
}: React.ComponentProps<typeof CB.ComboboxContent>) {
  const [control] = React.use(ControlContext)
  return (
    <CB.ComboboxContent
      sideOffset={sideOffset}
      anchor={anchor === undefined ? (control ?? undefined) : anchor}
      className={partClass(
        "z-50 flex max-h-[min(20rem,var(--available-height))] w-(--anchor-width) min-w-48 origin-(--transform-origin) flex-col overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxList({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxList>) {
  return (
    <CB.ComboboxList
      className={partClass("overflow-y-auto p-1 empty:hidden", className)}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CB.ComboboxItem<string>>) {
  return (
    <CB.ComboboxItem
      className={partClass(
        cn(
          "relative flex cursor-default items-center gap-2 rounded-md py-1.5 ps-2 pe-8 text-sm outline-none select-none",
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
          "in-data-[modality=keyboard]:data-highlighted:ring-2 in-data-[modality=keyboard]:data-highlighted:ring-ring",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <CB.ComboboxItemIndicator className="absolute end-2 flex items-center">
            <IconCheck aria-hidden="true" className="size-4" />
          </CB.ComboboxItemIndicator>
        </>
      )}
    </CB.ComboboxItem>
  )
}

function ComboboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxGroup>) {
  return (
    <CB.ComboboxGroup className={partClass("py-1", className)} {...props} />
  )
}

function ComboboxGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxGroupLabel>) {
  return (
    <CB.ComboboxGroupLabel
      className={partClass(
        "px-2 py-1 text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function ComboboxEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CB.ComboboxEmpty>) {
  return (
    <CB.ComboboxEmpty
      className={partClass(
        "text-center text-sm text-muted-foreground data-empty:px-3 data-empty:py-6 data-loading:px-3 data-loading:py-6",
        className,
      )}
      {...props}
    />
  )
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
}
