"use client"

import {
  type Icon,
  IconArrowsShuffle,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconMoodSmile,
  IconRefresh,
  IconTextDecrease,
  IconTextIncrease,
  IconTie,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { useMergedRef } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { MessageAction } from "./message-actions"

type RetryModifier = {
  value: string
  label: string
  icon: Icon
  /** What the screen reader says after a pick, such as "Generating a shorter version". */
  announcement: string
}

const retryModifiers: RetryModifier[] = [
  {
    value: "shorter",
    label: "Shorter",
    icon: IconTextDecrease,
    announcement: "Generating a shorter version",
  },
  {
    value: "longer",
    label: "Longer",
    icon: IconTextIncrease,
    announcement: "Generating a longer version",
  },
  {
    value: "formal",
    label: "More formal",
    icon: IconTie,
    announcement: "Generating a more formal version",
  },
  {
    value: "casual",
    label: "More casual",
    icon: IconMoodSmile,
    announcement: "Generating a more casual version",
  },
  {
    value: "different",
    label: "Another approach",
    icon: IconArrowsShuffle,
    announcement: "Generating another approach",
  },
]

type RetryActionProps = {
  onRetry?: () => void
  /** Retry with a change: gets the item's `value` ("shorter", "formal"…). Without it, there is no arrow for changes. */
  onRetryWith?: (modifier: string) => void
  modifiers?: RetryModifier[]
  /** Blocks both buttons, with the reason in the tooltip: "Wait for the agent to finish". */
  disabledReason?: string
  menuOpen?: boolean
  defaultMenuOpen?: boolean
  onMenuOpenChange?: (open: boolean) => void
  className?: string
}

/* Both segments light up together when the pair is hovered; the one under the pointer is stronger. */
const segment =
  "group-hover/split:not-aria-disabled:bg-accent group-hover/split:not-aria-disabled:text-foreground hover:not-aria-disabled:bg-state-active aria-expanded:bg-accent aria-expanded:text-foreground"

function RetryAction({
  onRetry,
  onRetryWith,
  modifiers = retryModifiers,
  disabledReason,
  menuOpen,
  defaultMenuOpen,
  onMenuOpenChange,
  className,
}: RetryActionProps) {
  const { announce, region } = useAnnouncer("retry-announcer")
  const retryWith = (value: string) => {
    const item = modifiers.find((modifier) => modifier.value === value)
    if (item) announce(item.announcement)
    onRetryWith?.(value)
  }
  return (
    <span
      data-slot="retry-action"
      className={cn("group/split inline-flex items-center", className)}
    >
      <MessageAction
        label="Try again"
        icon={IconRefresh}
        disabledReason={disabledReason}
        disabled={!onRetry}
        className={cn(onRetryWith && "rounded-r-none", segment)}
        onClick={() => {
          if (!onRetry) return
          announce("Generating another version")
          onRetry()
        }}
      />
      {onRetryWith && (
        <Menu
          open={menuOpen}
          defaultOpen={defaultMenuOpen}
          onOpenChange={onMenuOpenChange}
          onAction={retryWith}
        >
          <MenuTrigger
            disabled={disabledReason !== undefined}
            focusableWhenDisabled
            render={
              <MessageAction
                label="Try again with a change"
                tooltip="Changes"
                icon={IconChevronDown}
                disabledReason={disabledReason}
                data-split="menu"
                className={cn("w-4 rounded-l-none", segment)}
                iconClassName="size-3"
              />
            }
          />
          <MenuContent
            align="start"
            className="min-w-56 border-0 font-medium shadow-popover"
          >
            {modifiers.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                <MenuItemIcon>
                  <item.icon stroke={1.75} />
                </MenuItemIcon>
                {item.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      )}
      {region}
    </span>
  )
}

type VersionSwitcherProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The version in view, counting from 0. */
  value: number
  count: number
  /** Without it, the switcher only shows the version: the arrows are off. */
  onValueChange?: (value: number) => void
  /** A new version is on its way: the counter spins and the arrows stop. */
  generating?: boolean
}

const editable =
  "input, textarea, select, [contenteditable]:not([contenteditable=false])"

function isPlainAlt(event: KeyboardEvent) {
  return event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
}

/* Alt + ← → switches versions with focus on the message (the `article`); in a field it moves by word.
   At the end the key stops here: on Windows it means Back. */
function useAltArrows(node: HTMLElement | null, step: (delta: number) => void) {
  React.useEffect(() => {
    const message = node?.closest("article")
    if (!message) return
    const onKeyDown = (event: KeyboardEvent) => {
      const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      if (!delta || !isPlainAlt(event) || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest(editable))
        return
      event.preventDefault()
      step(delta)
    }
    message.addEventListener("keydown", onKeyDown)
    return () => message.removeEventListener("keydown", onKeyDown)
  }, [node, step])
}

function VersionSwitcher({
  value,
  count,
  onValueChange,
  generating,
  className,
  ref,
  ...props
}: VersionSwitcherProps) {
  const [node, setNode] = React.useState<HTMLSpanElement | null>(null)
  const nodeRef = useMergedRef(setNode, ref)
  const { announce, region } = useAnnouncer("version-announcer")
  const step = React.useCallback(
    (delta: number) => {
      const next = value + delta
      if (!onValueChange || generating || next < 0 || next >= count) return
      onValueChange(next)
      announce(`Showing version ${next + 1} of ${count}`)
    },
    [value, count, generating, onValueChange, announce],
  )
  useAltArrows(onValueChange ? node : null, step)
  if (count < 2) return null
  const arrow = "size-5 rounded-sm"
  const locked = !onValueChange || generating
  return (
    <span
      ref={nodeRef}
      data-slot="version-switcher"
      className={cn(
        "mr-0.5 inline-flex items-center text-xs text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    >
      <IconAction
        size="xs"
        side="bottom"
        label="Previous version"
        icon={IconChevronLeft}
        disabled={locked || value === 0}
        focusableWhenDisabled
        className={arrow}
        iconClassName="size-3.5"
        onClick={() => {
          step(-1)
        }}
      />
      <span
        aria-hidden="true"
        className="inline-flex min-w-6.5 items-center justify-center gap-0.75"
      >
        {generating && <Spinner className="size-3" />}
        {value + 1}/{count}
      </span>
      <span className="sr-only">
        Version {value + 1} of {count}
      </span>
      <IconAction
        size="xs"
        side="bottom"
        label="Next version"
        icon={IconChevronRight}
        disabled={locked || value === count - 1}
        focusableWhenDisabled
        className={arrow}
        iconClassName="size-3.5"
        onClick={() => {
          step(1)
        }}
      />
      {region}
    </span>
  )
}

export type { RetryActionProps, RetryModifier, VersionSwitcherProps }
export { RetryAction, retryModifiers, VersionSwitcher }
