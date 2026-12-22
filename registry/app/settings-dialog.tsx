"use client"

import { IconX } from "@tabler/icons-react"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { cn } from "cn"
import * as React from "react"

import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { partClass } from "@/lib/part-class"

const SettingsDialog = Dialog
const SettingsDialogTrigger = DialogTrigger

/* The same width as the `sm:` variant, which moves the menu to the side. */
const wideQuery = "(width >= 40rem)"

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(wideQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/* The arrow keys follow the menu: up and down in the column, left and right in the row. */
function useIsWide() {
  return React.useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(wideQuery).matches,
    () => true,
  )
}

type SettingsDialogContentProps = Omit<
  React.ComponentProps<typeof DialogContent>,
  "children" | "showCloseButton"
> & {
  /** The open section, to control it. */
  section?: string
  /** The section that shows first, when uncontrolled. */
  defaultSection?: string
  onSectionChange?: (section: string) => void
  closeLabel?: string
  children?: React.ReactNode
}

function SettingsDialogContent({
  section,
  defaultSection,
  onSectionChange,
  closeLabel = "Close",
  className,
  children,
  ...props
}: SettingsDialogContentProps) {
  const isWide = useIsWide()
  return (
    <DialogContent
      showCloseButton={false}
      className={partClass(
        "block h-[min(32.5rem,calc(100dvh-2rem))] w-[min(46rem,calc(100%-2rem))] overflow-hidden p-0",
        className,
      )}
      {...props}
    >
      <Tabs
        value={section}
        defaultValue={defaultSection}
        onValueChange={(next) => {
          if (typeof next === "string") onSectionChange?.(next)
        }}
        orientation={isWide ? "vertical" : "horizontal"}
        className="flex size-full min-h-0 flex-col sm:flex-row"
      >
        {children}
      </Tabs>
      <DialogClose
        aria-label={closeLabel}
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon-sm" }),
          "absolute top-3.5 right-3.5 text-muted-foreground",
        )}
      >
        <IconX aria-hidden="true" />
      </DialogClose>
    </DialogContent>
  )
}

type SettingsDialogMenuProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Names the dialog and shows above the sections. */
  title: React.ReactNode
}

function SettingsDialogMenu({
  title,
  className,
  children,
  ...props
}: SettingsDialogMenuProps) {
  const titleId = React.useId()
  return (
    <div
      data-slot="settings-dialog-menu"
      className={cn(
        "flex shrink-0 flex-col border-b bg-sidebar px-2.5 pb-2.5 text-sidebar-foreground sm:w-48 sm:border-e sm:border-b-0",
        className,
      )}
      {...props}
    >
      <DialogTitle className="flex h-12 shrink-0 items-center ps-2 pe-10 text-sm">
        <span id={titleId}>{title}</span>
      </DialogTitle>
      <TabsList
        aria-labelledby={titleId}
        className="flex min-h-0 flex-wrap gap-0.75 overflow-y-auto sm:flex-col sm:flex-nowrap"
      >
        {children}
      </TabsList>
    </div>
  )
}

type SettingsDialogItemProps = Omit<
  React.ComponentProps<typeof TabsTab>,
  "children"
> & {
  /** A 16px icon. */
  icon?: React.ReactNode
  children?: React.ReactNode
}

function SettingsDialogItem({
  icon,
  className,
  children,
  ...props
}: SettingsDialogItemProps) {
  return (
    <TabsTab
      className={partClass(
        "flex h-7.5 min-w-0 shrink-0 cursor-pointer items-center gap-2.25 rounded-lg px-2 text-start text-[13px] font-medium outline-none select-none hover:bg-foreground/4 focus-visible:inset-ring-2 focus-visible:inset-ring-ring data-disabled:pointer-events-none data-disabled:opacity-50 data-selected:bg-foreground/6 data-selected:font-semibold",
        className,
      )}
      {...props}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          className="grid size-4 shrink-0 place-items-center text-icon [&>svg:not([class*='size-'])]:size-4"
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 truncate">{children}</span>
    </TabsTab>
  )
}

type SettingsDialogPanelProps = Omit<
  React.ComponentProps<typeof TabsPanel>,
  "children" | "title"
> & {
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
}

function SettingsDialogPanel({
  title,
  description,
  className,
  children,
  ...props
}: SettingsDialogPanelProps) {
  return (
    <TabsPanel
      className={partClass(
        "flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-6 outline-none [scrollbar-width:thin] focus-visible:inset-ring-2 focus-visible:inset-ring-ring *:shrink-0",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1.5 pe-8">
        <h3 className="text-lg leading-6 font-semibold text-balance">
          {title}
        </h3>
        {description !== undefined && (
          <p className="text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children}
    </TabsPanel>
  )
}

export type {
  SettingsDialogContentProps,
  SettingsDialogItemProps,
  SettingsDialogMenuProps,
  SettingsDialogPanelProps,
}
export {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogItem,
  SettingsDialogMenu,
  SettingsDialogPanel,
  SettingsDialogTrigger,
}
