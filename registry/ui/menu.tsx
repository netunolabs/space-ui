"use client"

import {
  IconCheck,
  IconChevronRight,
  IconCircleFilled,
} from "@tabler/icons-react"
import {
  MenuCheckboxItem as MenuCheckboxItemPrimitive,
  MenuContent as MenuContentPrimitive,
  MenuContextTrigger as MenuContextTriggerPrimitive,
  MenuGroupLabel as MenuGroupLabelPrimitive,
  MenuGroup as MenuGroupPrimitive,
  MenuItemIcon as MenuItemIconPrimitive,
  MenuItemIndicator as MenuItemIndicatorPrimitive,
  MenuItem as MenuItemPrimitive,
  Menu as MenuPrimitive,
  MenuRadioGroup as MenuRadioGroupPrimitive,
  MenuRadioItem as MenuRadioItemPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
  MenuShortcut as MenuShortcutPrimitive,
  MenuSubContent as MenuSubContentPrimitive,
  MenuSub as MenuSubPrimitive,
  MenuSubTrigger as MenuSubTriggerPrimitive,
  MenuTrigger as MenuTriggerPrimitive,
} from "@ui-sdk/react/menu"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* `data-highlighted` exists (it is in the ui-sdk `MenuItemState` type), but the
   Menu page doesn't list it. */

const panel =
  "m-0 max-h-(--available-height) min-w-40 overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-md outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none"

const item =
  "relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-pending:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground [&_[data-slot=menu-shortcut]]:ml-auto [&_[data-slot=menu-shortcut]]:pl-4 [&_[data-slot=menu-shortcut]]:text-xs [&_[data-slot=menu-shortcut]]:tracking-widest [&_[data-slot=menu-shortcut]]:text-muted-foreground"

const Menu = MenuPrimitive
const MenuTrigger = MenuTriggerPrimitive
const MenuSub = MenuSubPrimitive
const MenuRadioGroup = MenuRadioGroupPrimitive

function MenuContextTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenuContextTriggerPrimitive>) {
  return (
    <MenuContextTriggerPrimitive
      className={partClass(
        "outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  )
}

type MenuContentChildren<Payload> = React.ComponentProps<
  typeof MenuContentPrimitive<Payload>
>["children"]

type GrabberProps = {
  /** Shows the grabber at the top when the menu becomes a sheet on phones. */
  grabber?: boolean
}

const grabberPanel = cn(panel, "data-[presentation=sheet]:pt-2")

/* The grabber is only drawn: dragging the sheet down already closes it from any point. */
function withGrabber<Payload>(
  children: MenuContentChildren<Payload>,
  grabber: boolean | undefined,
): MenuContentChildren<Payload> {
  if (!grabber) return children
  return (state) => (
    <>
      {state.presentation === "sheet" && (
        <div
          aria-hidden="true"
          data-slot="menu-grabber"
          className="mx-auto mb-2 h-1 w-9 rounded-full bg-input"
        />
      )}
      {typeof children === "function" ? children(state) : children}
    </>
  )
}

function MenuContent<Payload = unknown>({
  className,
  sideOffset = 4,
  grabber,
  children,
  ...props
}: React.ComponentProps<typeof MenuContentPrimitive<Payload>> & GrabberProps) {
  return (
    <MenuContentPrimitive<Payload>
      sideOffset={sideOffset}
      className={partClass(grabber ? grabberPanel : panel, className)}
      {...props}
    >
      {withGrabber(children, grabber)}
    </MenuContentPrimitive>
  )
}

function MenuSubContent({
  className,
  grabber,
  children,
  ...props
}: React.ComponentProps<typeof MenuSubContentPrimitive> & GrabberProps) {
  return (
    <MenuSubContentPrimitive
      className={partClass(grabber ? grabberPanel : panel, className)}
      {...props}
    >
      {withGrabber(children, grabber)}
    </MenuSubContentPrimitive>
  )
}

type MenuItemProps = React.ComponentProps<typeof MenuItemPrimitive> & {
  variant?: "default" | "destructive"
  /** Indents the text to align with items that have an icon or indicator. */
  inset?: boolean
}

function MenuItem({
  className,
  variant = "default",
  inset,
  ...props
}: MenuItemProps) {
  return (
    <MenuItemPrimitive
      destructive={variant === "destructive" || undefined}
      data-inset={inset || undefined}
      className={partClass(
        cn(
          item,
          "data-inset:pl-8 data-destructive:text-status-danger-text data-destructive:data-highlighted:bg-destructive/10 data-destructive:data-highlighted:text-status-danger-text data-destructive:[&_svg]:text-status-danger-text!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function MenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof MenuItemIconPrimitive>) {
  return (
    <MenuItemIconPrimitive
      className={partClass("inline-flex", className)}
      {...props}
    />
  )
}

function MenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuCheckboxItemPrimitive>) {
  return (
    <MenuCheckboxItemPrimitive
      className={partClass(cn(item, "pl-8"), className)}
      {...props}
    >
      {(state) => (
        <>
          <span className="absolute left-2 flex size-4 items-center justify-center">
            <MenuItemIndicatorPrimitive>
              <IconCheck aria-hidden="true" className="text-foreground!" />
            </MenuItemIndicatorPrimitive>
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuCheckboxItemPrimitive>
  )
}

function MenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuRadioItemPrimitive>) {
  return (
    <MenuRadioItemPrimitive
      className={partClass(cn(item, "pl-8"), className)}
      {...props}
    >
      {(state) => (
        <>
          <span className="absolute left-2 flex size-4 items-center justify-center">
            <MenuItemIndicatorPrimitive>
              <IconCircleFilled
                aria-hidden="true"
                className="size-2 fill-current text-foreground!"
              />
            </MenuItemIndicatorPrimitive>
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuRadioItemPrimitive>
  )
}

function MenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuSubTriggerPrimitive>) {
  return (
    <MenuSubTriggerPrimitive
      className={partClass(
        cn(item, "data-open:bg-accent data-open:text-accent-foreground"),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <IconChevronRight aria-hidden="true" className="ml-auto" />
        </>
      )}
    </MenuSubTriggerPrimitive>
  )
}

function MenuGroup(props: React.ComponentProps<typeof MenuGroupPrimitive>) {
  return <MenuGroupPrimitive {...props} />
}

function MenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroupLabelPrimitive>) {
  return (
    <MenuGroupLabelPrimitive
      className={partClass(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparatorPrimitive>) {
  return (
    <MenuSeparatorPrimitive
      className={partClass("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function MenuShortcut({
  className,
  ...props
}: React.ComponentProps<typeof MenuShortcutPrimitive>) {
  return (
    <MenuShortcutPrimitive
      className={partClass(
        "ml-auto pl-4 text-xs tracking-widest text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

export {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
}
