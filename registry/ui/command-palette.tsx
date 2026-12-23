"use client"

import { IconSearch } from "@tabler/icons-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
} from "@ui-sdk/react/command"
import { cn } from "cn"
import type * as React from "react"

import { Dialog, DialogContent, DialogTitle } from "./dialog"
import { defineText, useKitText } from "./kit-text"

const commandPaletteText = defineText({
  title: "Search",
  empty: "No results found.",
})

type CommandPaletteItem = {
  value: string
  /** The name shown and searched, ignoring case and accents. */
  label: string
  /** At the end of the row, fainter: where the item is, or who. */
  hint?: string
  /** An icon, a face or an `IconTile`, in a 20px box. */
  icon?: React.ReactNode
  /** More words the search matches. With the query itself in it, the item always shows. */
  keywords?: string[]
  disabled?: boolean
}

type CommandPaletteGroup = {
  id: string
  /** Without it, the group has no title, like one last action below the results. */
  label?: string
  items: readonly CommandPaletteItem[]
}

type CommandPaletteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: readonly CommandPaletteGroup[]
  onSelect: (value: string) => void
  /** `false` keeps the window open after a choice, for one that leads to another step. */
  closeOnSelect?: boolean
  /** Names the window and the field. By default, "Search". */
  title?: string
  /** By default, the `title`. */
  placeholder?: string
  query?: string
  onQueryChange?: (query: string) => void
  /** `false` when the results in `groups` already come filtered, such as from a server. */
  filter?: "contains" | "fuzzy" | false
  className?: string
}

function Row({ value, label, hint, icon, ...item }: CommandPaletteItem) {
  return (
    <CommandItem
      value={value}
      label={label}
      className="group/item flex h-9 cursor-default items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium outline-none select-none data-disabled:opacity-50 data-highlighted:bg-state-active"
      {...item}
    >
      {icon && (
        <CommandItemIcon className="grid size-5 shrink-0 place-items-center text-icon [&>svg:not([class*='size-'])]:size-4">
          {icon}
        </CommandItemIcon>
      )}
      <span className="min-w-0 truncate">{label}</span>
      {hint && (
        <span className="ml-auto max-w-1/2 shrink-0 truncate pl-4 text-xs font-normal text-faint-foreground group-data-highlighted/item:text-muted-foreground">
          {hint}
        </span>
      )}
    </CommandItem>
  )
}

/* The search over everything, usually behind mod+k: it takes the person to a place or runs an action. */
function CommandPalette({
  open,
  onOpenChange,
  groups,
  onSelect,
  closeOnSelect = true,
  title,
  placeholder,
  query,
  onQueryChange,
  filter = "contains",
  className,
}: CommandPaletteProps) {
  const words = useKitText(commandPaletteText)
  const name = title ?? words.title
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "mt-[12dvh] mb-auto flex max-h-[min(30rem,76dvh)] w-[min(34rem,calc(100%-2rem))] flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-popover p-0 text-popover-foreground shadow-popover",
          className,
        )}
      >
        <DialogTitle className="sr-only">{name}</DialogTitle>
        <Command
          filter={filter}
          query={query}
          onQueryChange={(next) => onQueryChange?.(next)}
          onAction={(value) => {
            if (closeOnSelect) onOpenChange(false)
            onSelect(value)
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex h-13 shrink-0 items-center gap-2.5 border-b px-4.5">
            <IconSearch
              aria-hidden="true"
              stroke={1.75}
              className="size-4.5 shrink-0 text-icon"
            />
            <CommandInput
              aria-label={name}
              placeholder={placeholder ?? name}
              className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint-foreground pointer-coarse:text-base"
            />
          </div>
          <CommandEmpty className="px-4 py-10 text-center text-[13px] text-muted-foreground empty:hidden">
            {words.empty}
          </CommandEmpty>
          <CommandList className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin] empty:hidden">
            {groups.map(({ id, label, items }) => (
              <CommandGroup key={id} className="not-first:mt-1">
                {label && (
                  <CommandGroupLabel className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                    {label}
                  </CommandGroupLabel>
                )}
                {items.map((item) => (
                  <Row key={item.value} {...item} />
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

export type { CommandPaletteGroup, CommandPaletteItem, CommandPaletteProps }
export { CommandPalette, commandPaletteText }
