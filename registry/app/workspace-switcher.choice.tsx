"use client"

import { IconCheck } from "@tabler/icons-react"
import { MenuItemIndicator, MenuRadioItem } from "@ui-sdk/react/menu"
import type * as React from "react"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { partClass } from "@/lib/part-class"

/* The look both menus share. It goes by role to reach the app's own items, submenu triggers included. */
const compactMenuClass =
  "border-0 text-[12.5px] leading-4.5 shadow-popover [&_[role^=menuitem]]:h-7.5 [&_[role^=menuitem]]:cursor-pointer [&_[role^=menuitem]]:rounded-lg [&_[role^=menuitem]]:py-0 [&_[role^=menuitem]]:font-medium [&_[role=menuitem]_svg:not([class*='text-'])]:text-icon"

const compactGroupLabelClass = "py-1 text-[11.5px] leading-4"

const choiceClass =
  "flex h-7.5 cursor-pointer items-center gap-2 rounded-lg px-2 text-[12.5px] leading-4.5 font-medium outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground"

type WorkspaceInitialProps = { label: string; size?: 16 | 20 }

/* See-through, because the solid gray disappears on the sidebar and on a tinted row. */
function WorkspaceInitial({ label, size = 16 }: WorkspaceInitialProps) {
  return (
    <PersonAvatar
      name={label}
      initials={1}
      shape="square"
      size={size}
      className="bg-foreground/8"
    />
  )
}

type WorkspaceChoiceProps = Omit<
  React.ComponentProps<typeof MenuRadioItem>,
  "children" | "label"
> & {
  label: string
  /** Before the label, in a 16px slot. Without it, the label's initial in a square. */
  icon?: React.ReactNode
  /** Short text at the end of the row, such as the role. */
  end?: React.ReactNode
  /** Read after the label by screen readers only, such as the status a dot shows. */
  hiddenLabel?: string
}

/* The ui-sdk's item, not the kit's `MenuRadioItem`: the check goes at the end, and the kit's puts a dot at the start. */
function WorkspaceChoice({
  label,
  icon,
  end,
  hiddenLabel,
  closeOnSelect = true,
  className,
  ...props
}: WorkspaceChoiceProps) {
  return (
    <MenuRadioItem
      label={label}
      closeOnSelect={closeOnSelect}
      className={partClass(choiceClass, className)}
      {...props}
    >
      <span className="grid size-4 shrink-0 place-items-center">
        {icon ?? <WorkspaceInitial label={label} />}
      </span>
      <span className="min-w-0 flex-1 truncate">
        {label}
        {hiddenLabel && <span className="sr-only">, {hiddenLabel}</span>}
      </span>
      {end !== undefined && (
        <span className="shrink-0 text-[11.5px] leading-4 font-normal text-muted-foreground">
          {end}
        </span>
      )}
      <span className="grid size-4 shrink-0 place-items-center">
        <MenuItemIndicator>
          <IconCheck aria-hidden="true" className="size-3.5 text-foreground" />
        </MenuItemIndicator>
      </span>
    </MenuRadioItem>
  )
}

export type { WorkspaceChoiceProps }
export {
  compactGroupLabelClass,
  compactMenuClass,
  WorkspaceChoice,
  WorkspaceInitial,
}
