"use client"

import {
  IconAlertTriangle,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconX,
} from "@tabler/icons-react"
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input"
import { cn } from "cn"
import type * as React from "react"

import { RadioGroup, RadioOption } from "@/components/ui/radio-group"

import { RequestButton } from "./request-frame"

type ConnectPermission = {
  label: string
  /** `missing` is what is left to ask for: it gets the X, in amber. */
  state?: "granted" | "missing"
  /** The faint note: "already granted", "missing". */
  note?: string
}

function ConnectAccountPermissions({
  items,
  className,
  ...props
}: React.ComponentProps<"ul"> & { items: ConnectPermission[] }) {
  return (
    <ul
      data-slot="connect-account-permissions"
      className={cn(
        "mt-2 ml-7.5 grid gap-1 text-[13px] leading-[18px] text-muted-foreground",
        className,
      )}
      {...props}
    >
      {items.map((item) => {
        const missing = item.state === "missing"
        const Glyph = missing ? IconX : IconCheck
        return (
          <li
            key={item.label}
            className={cn(
              "flex items-center gap-1.5",
              missing && "text-status-warning-text",
            )}
          >
            <Glyph
              aria-hidden="true"
              stroke={1.75}
              className={cn(
                "size-3.5 shrink-0",
                !missing && "text-status-success-text",
              )}
            />
            <span>
              {item.label}
              {item.note && (
                <span className="text-faint-foreground"> · {item.note}</span>
              )}
              {item.state && !item.note && (
                <span className="sr-only">
                  {missing ? " (missing)" : " (already granted)"}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

type ConnectAccountOption = { value: string; label: string; detail?: string }

type ConnectAccountPickerProps = {
  label: string
  options: ConnectAccountOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  className?: string
}

/* The account list is a radio group: arrows switch, Tab enters and leaves in a single stop. */
function ConnectAccountPicker({
  label,
  options,
  className,
  ...state
}: ConnectAccountPickerProps) {
  return (
    <RadioGroup<string>
      aria-label={label}
      data-slot="connect-account-picker"
      className={cn("mt-1.5 ml-7.5 gap-0.5", className)}
      {...state}
    >
      {options.map((option) => (
        <RadioOption
          key={option.value}
          value={option.value}
          variant="neutral"
          className="min-h-7 items-center gap-2 px-2 py-[5px] text-[13px] leading-[18px] *:data-[slot=radio-option-mark]:my-0"
        >
          <span className="min-w-0 truncate">{option.label}</span>
          {option.detail && (
            <span className="ml-auto pl-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
              {option.detail}
            </span>
          )}
        </RadioOption>
      ))}
    </RadioGroup>
  )
}

type ConnectAccountTokenProps = Omit<
  React.ComponentProps<typeof PasswordInput>,
  "className" | "children"
> & {
  label: string
  /** The name of the button that shows the value; it stays the same, `aria-pressed` is what changes. */
  revealLabel?: string
  className?: string
}

/* The value stays in the field and goes straight to the vault: the agent never gets it. */
function ConnectAccountToken({
  label,
  revealLabel = "Show token",
  className,
  ...props
}: ConnectAccountTokenProps) {
  return (
    <PasswordInput
      autoComplete="off"
      className={cn(
        "mt-2.5 ml-7.5 flex h-9 items-center gap-1.5 rounded-lg bg-background pr-1 pl-3 inset-ring inset-ring-input has-focus-visible:inset-ring-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/25",
        className,
      )}
      {...props}
    >
      <PasswordInputControl
        aria-label={label}
        spellCheck={false}
        className="h-full min-w-0 flex-1 bg-transparent font-mono text-[13px] tracking-normal text-foreground outline-none"
      />
      <PasswordInputToggle
        aria-label={revealLabel}
        className="grid size-7 shrink-0 place-items-center rounded-lg text-icon outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {(state) =>
          state.visible ? (
            <IconEyeOff aria-hidden="true" stroke={1.75} className="size-3.5" />
          ) : (
            <IconEye aria-hidden="true" stroke={1.75} className="size-3.5" />
          )
        }
      </PasswordInputToggle>
    </PasswordInput>
  )
}

type ConnectAccountBannerProps = React.ComponentProps<"section"> & {
  actionLabel?: string
  onAction?: () => void
}

/* Above the composer, when the agent cannot work without the account. */
function ConnectAccountBanner({
  actionLabel = "Connect",
  onAction,
  className,
  children,
  ...props
}: ConnectAccountBannerProps) {
  return (
    <section
      aria-label="Account required"
      data-slot="connect-account-banner"
      className={cn(
        "flex min-h-11 min-w-0 items-center gap-2 rounded-xl bg-surface-raised py-1.5 pr-1.5 pl-3 text-sm text-foreground ring-1 ring-border",
        className,
      )}
      {...props}
    >
      <IconAlertTriangle
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 shrink-0 text-status-warning-text"
      />
      <span className="min-w-0 flex-1">{children}</span>
      <RequestButton look="primary" onClick={onAction}>
        {actionLabel}
      </RequestButton>
    </section>
  )
}

export type {
  ConnectAccountBannerProps,
  ConnectAccountOption,
  ConnectAccountPickerProps,
  ConnectAccountTokenProps,
  ConnectPermission,
}
export {
  ConnectAccountBanner,
  ConnectAccountPermissions,
  ConnectAccountPicker,
  ConnectAccountToken,
}
