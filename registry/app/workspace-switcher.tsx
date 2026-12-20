"use client"

import { IconSelector } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { StatusDot, type StatusTone } from "@/components/ui/ai-chat/status-dot"
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"
import { partClass } from "@/lib/part-class"

import {
  compactGroupLabelClass,
  compactMenuClass,
  WorkspaceChoice,
  WorkspaceInitial,
} from "./workspace-switcher.choice"

type WorkspaceStatus = "online" | "offline" | "checking" | "unknown"

type WorkspaceSwitcherItem = {
  readonly id: string
  readonly label: string
  /** The trigger's second line, such as the plan or the address. */
  readonly description?: string
  /** Short text on the right of the item in the menu, such as the role or the region. */
  readonly meta?: string
  /** In place of the initial: a logo or an avatar, sized for 16px. */
  readonly avatar?: React.ReactNode
  /** A dot in place of the avatar, for environments and servers. */
  readonly status?: WorkspaceStatus
}

type WorkspaceSwitcherVariant = "control" | "ghost"

type WorkspaceSwitcherProps = Omit<
  React.ComponentProps<typeof MenuTrigger>,
  "children"
> & {
  items: readonly WorkspaceSwitcherItem[]
  /** The current item's id. Controlled: update it in `onValueChange`. */
  value?: string | null
  onValueChange?: (id: string) => void
  /** `MenuItem`s after the list, such as "Create workspace". */
  actions?: React.ReactNode
  variant?: WorkspaceSwitcherVariant
  /** Read before the current item by screen readers: it completes the trigger's name. */
  label?: string
  placeholder?: string
  /** The title above the list; `null` hides it. */
  groupLabel?: React.ReactNode
  statusLabels?: Partial<Record<WorkspaceStatus, string>>
}

const tones: Record<WorkspaceStatus, StatusTone> = {
  online: "success",
  offline: "danger",
  checking: "warning",
  unknown: "neutral",
}

const defaultStatusLabels: Record<WorkspaceStatus, string> = {
  online: "Online",
  offline: "Offline",
  checking: "Checking",
  unknown: "Unknown",
}

const triggerClass =
  "flex w-full min-w-0 cursor-pointer items-center text-left outline-none transition-[background-color,box-shadow] select-none focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none"

const variantClass: Record<WorkspaceSwitcherVariant, string> = {
  control:
    "gap-2.5 rounded-[10px] bg-control px-2.5 py-1.5 shadow-control hover:shadow-control-hover data-open:shadow-control-hover",
  ghost:
    "gap-2 rounded-lg py-0.75 ps-1 pe-1.5 hover:bg-foreground/4 data-open:bg-foreground/6",
}

type MarkProps = { item: WorkspaceSwitcherItem; size: 16 | 20 }

function Mark({ item, size }: MarkProps) {
  if (item.status)
    return (
      <StatusDot
        tone={tones[item.status]}
        pulse={item.status === "checking"}
        halo={item.status !== "unknown"}
      />
    )
  return item.avatar ?? <WorkspaceInitial label={item.label} size={size} />
}

type CurrentProps = {
  current?: WorkspaceSwitcherItem
  placeholder: string
  statusLabel?: string
  variant: WorkspaceSwitcherVariant
}

function Current({ current, placeholder, statusLabel, variant }: CurrentProps) {
  return (
    <>
      {current && (
        <span className="grid size-5 shrink-0 place-items-center">
          <Mark item={current} size={20} />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            "truncate font-medium",
            variant === "control" ? "text-sm" : "text-[13px] leading-4",
            current ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {current?.label ?? placeholder}
          {statusLabel && <span className="sr-only">, {statusLabel}</span>}
        </span>
        {current?.description && (
          <span
            className={cn(
              "truncate text-[11.5px] text-muted-foreground",
              variant === "control" ? "leading-4" : "leading-3.5",
            )}
          >
            {current.description}
          </span>
        )}
      </span>
      <IconSelector
        aria-hidden="true"
        className="size-3.5 shrink-0 text-icon"
      />
    </>
  )
}

function WorkspaceSwitcher({
  items,
  value,
  onValueChange,
  actions,
  variant = "control",
  label = "Switch workspace",
  placeholder = "No workspace",
  groupLabel = "Workspaces",
  statusLabels,
  className,
  ...props
}: WorkspaceSwitcherProps) {
  const labels = { ...defaultStatusLabels, ...statusLabels }
  const current = items.find((item) => item.id === value)
  const hasItems = items.length > 0
  return (
    <Menu>
      <MenuTrigger
        data-variant={variant}
        className={partClass(
          cn(triggerClass, variantClass[variant]),
          className,
        )}
        {...props}
      >
        <span className="sr-only">{label}: </span>
        <Current
          current={current}
          placeholder={placeholder}
          statusLabel={current?.status && labels[current.status]}
          variant={variant}
        />
      </MenuTrigger>
      <MenuContent
        align="start"
        className={cn(compactMenuClass, "w-(--anchor-width) min-w-56")}
      >
        {hasItems && (
          <MenuRadioGroup value={value ?? null} onValueChange={onValueChange}>
            {groupLabel && (
              <MenuGroupLabel className={compactGroupLabelClass}>
                {groupLabel}
              </MenuGroupLabel>
            )}
            {items.map((item) => (
              <WorkspaceChoice
                key={item.id}
                value={item.id}
                label={item.label}
                meta={item.meta}
                leading={<Mark item={item} size={16} />}
                hiddenLabel={item.status && labels[item.status]}
              />
            ))}
          </MenuRadioGroup>
        )}
        {hasItems && actions && <MenuSeparator />}
        {actions}
      </MenuContent>
    </Menu>
  )
}

export type {
  WorkspaceStatus,
  WorkspaceSwitcherItem,
  WorkspaceSwitcherProps,
  WorkspaceSwitcherVariant,
}
export { WorkspaceSwitcher }
