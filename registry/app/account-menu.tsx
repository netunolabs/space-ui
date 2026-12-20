"use client"

import { IconSelector } from "@tabler/icons-react"
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar"
import { cn } from "cn"
import type * as React from "react"

import {
  PersonAvatar,
  type PersonAvatarProps,
} from "@/components/ui/ai-chat/person-avatar"
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuTrigger,
} from "@/components/ui/menu"
import { partClass } from "@/lib/part-class"

import {
  compactGroupLabelClass,
  compactMenuClass,
  WorkspaceChoice,
} from "./workspace-switcher.choice"

const AccountMenu = Menu

type Person = {
  name: string
  email?: string
  /** The photo's URL. Without it, or while it loads or if it fails, the initials. */
  image?: string
  /** Colors the initials' circle; without it, gray. */
  hue?: PersonAvatarProps["hue"]
}

/* Decorative: the name is beside it, or in the trigger's name. */
function Face({
  name,
  image,
  hue,
  className,
}: Omit<Person, "email"> & { className: string }) {
  return (
    <Avatar
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full",
        className,
      )}
    >
      {image && (
        <AvatarImage
          src={image}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <AvatarFallback className="contents">
        {/* See-through, because the solid gray disappears on the rail's. */}
        <PersonAvatar
          name={name}
          hue={hue}
          size={28}
          className={cn("size-full", !hue && "bg-foreground/8 text-foreground")}
        />
      </AvatarFallback>
    </Avatar>
  )
}

function Identity({ name, email }: Pick<Person, "name" | "email">) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[13px] leading-4.5 font-medium text-foreground">
        {name}
      </span>
      {email && (
        <span className="truncate text-[11.5px] leading-4 text-muted-foreground">
          {email}
        </span>
      )}
    </span>
  )
}

type AccountMenuTriggerVariant = "avatar" | "row"

type AccountMenuTriggerProps = Omit<
  React.ComponentProps<typeof MenuTrigger>,
  "children"
> &
  Person & {
    variant?: AccountMenuTriggerVariant
    /** Read before the name by screen readers: it completes the trigger's name. */
    label?: string
  }

const faceButton =
  "shrink-0 cursor-pointer rounded-lg outline-none transition-colors select-none focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none"

/* The avatar's offset matches the rail it sits on, like the rail's own items. */
const accountTriggers: Record<AccountMenuTriggerVariant, string> = {
  avatar: cn(
    faceButton,
    "grid size-9 place-items-center hover:bg-aurora/15 focus-visible:ring-offset-2 focus-visible:ring-offset-rail data-open:bg-aurora/15",
  ),
  row: cn(
    faceButton,
    "flex w-full min-w-0 items-center gap-2 p-1.5 text-left hover:bg-foreground/4 data-open:bg-foreground/6",
  ),
}

function AccountMenuTrigger({
  name,
  email,
  image,
  hue,
  variant = "avatar",
  label = "Account",
  className,
  ...props
}: AccountMenuTriggerProps) {
  const row = variant === "row"
  return (
    <MenuTrigger
      data-variant={variant}
      className={partClass(accountTriggers[variant], className)}
      {...props}
    >
      <span className="sr-only">
        {row ? `${label}: ` : `${label}: ${name}`}
      </span>
      <Face
        name={name}
        image={image}
        hue={hue}
        className={row ? "size-7" : "size-7.5"}
      />
      {row && (
        <>
          <Identity name={name} email={email} />
          <IconSelector
            aria-hidden="true"
            className="size-3.5 shrink-0 text-icon"
          />
        </>
      )}
    </MenuTrigger>
  )
}

function AccountMenuContent({
  side = "right",
  align = "end",
  sideOffset = 12,
  className,
  ...props
}: React.ComponentProps<typeof MenuContent>) {
  return (
    <MenuContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={partClass(cn(compactMenuClass, "w-56"), className)}
      {...props}
    />
  )
}

type AccountMenuHeaderProps = Omit<React.ComponentProps<"div">, "children"> &
  Person

function AccountMenuHeader({
  name,
  email,
  image,
  hue,
  className,
  ...props
}: AccountMenuHeaderProps) {
  return (
    <div
      data-slot="account-menu-header"
      className={cn("flex min-w-0 items-center gap-2.5 px-2 py-1.5", className)}
      {...props}
    >
      <Face name={name} image={image} hue={hue} className="size-8" />
      <Identity name={name} email={email} />
    </div>
  )
}

type AccountMenuWorkspacesProps = Omit<
  React.ComponentProps<typeof MenuRadioGroup>,
  "children"
> & {
  /** The title above the list; `null` hides it. */
  label?: React.ReactNode
  children?: React.ReactNode
}

function AccountMenuWorkspaces({
  label = "Workspaces",
  children,
  ...props
}: AccountMenuWorkspacesProps) {
  return (
    <MenuRadioGroup {...props}>
      {label && (
        <MenuGroupLabel className={compactGroupLabelClass}>
          {label}
        </MenuGroupLabel>
      )}
      {children}
    </MenuRadioGroup>
  )
}

type AccountMenuWorkspaceProps = Omit<
  React.ComponentProps<typeof WorkspaceChoice>,
  "leading" | "hiddenLabel"
> & {
  /** In place of the initial: a logo or an avatar, sized for 16px. */
  avatar?: React.ReactNode
}

function AccountMenuWorkspace({ avatar, ...props }: AccountMenuWorkspaceProps) {
  return <WorkspaceChoice leading={avatar} {...props} />
}

export type {
  AccountMenuHeaderProps,
  AccountMenuTriggerProps,
  AccountMenuTriggerVariant,
  AccountMenuWorkspaceProps,
  AccountMenuWorkspacesProps,
}
export {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
  AccountMenuWorkspace,
  AccountMenuWorkspaces,
}
