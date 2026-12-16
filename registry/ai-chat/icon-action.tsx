"use client"

import {
  type Icon,
  IconAlertCircle,
  IconCheck,
  IconCopy,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useAnnouncer } from "./announcer"

type IconActionSize = "xs" | "sm"

type IconActionPressedStyle = "background" | "icon"

const sizes: Record<IconActionSize, string> = {
  xs: "size-6 rounded-md",
  sm: "size-7 rounded-lg",
}

const pressedStyles: Record<IconActionPressedStyle, string> = {
  background: "aria-pressed:bg-state-active aria-pressed:text-foreground",
  icon: "aria-pressed:text-foreground",
}

type IconActionProps = Omit<
  ButtonProps,
  "children" | "size" | "variant" | "aria-label" | "aria-pressed" | "data-slot"
> & {
  /** The button's name: becomes the `aria-label` and, without `tooltip`, the tooltip text. */
  label: string
  /** The short tooltip text, when the name is longer: "More" for "More message actions". */
  tooltip?: string
  icon: Icon
  size?: IconActionSize
  /** Shortcut shown in the tooltip, such as "mod+c". Doesn't register the key. */
  shortcut?: string
  /** With a value, the button toggles and announces `aria-pressed`. */
  pressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  /** `icon` doesn't fill the background: only the icon goes to `--foreground`. */
  pressedStyle?: IconActionPressedStyle
  /** Disables with `aria-disabled`: the button stays in the Tab order and the tooltip gives the reason as a description. */
  disabledReason?: string
  /** In ms, until the tooltip opens on hover. */
  delay?: number
  strokeWidth?: number
  side?: React.ComponentProps<typeof TooltipContent>["side"]
  align?: React.ComponentProps<typeof TooltipContent>["align"]
  closeOnPress?: boolean
  iconClassName?: string
}

function withToggle(
  onClick: ButtonProps["onClick"],
  pressed?: boolean,
  onPressedChange?: (pressed: boolean) => void,
): ButtonProps["onClick"] {
  if (pressed === undefined || !onPressedChange) return onClick
  return (event, details) => {
    onPressedChange(!pressed)
    return onClick?.(event, details)
  }
}

/* A "label" tooltip names through aria-labelledby, which beats aria-label: with `tooltip`, the button points to itself and keeps `label`. */
function useOwnName(tooltip: string | undefined, id: string | undefined) {
  const own = React.useId()
  if (tooltip === undefined) return {}
  const resolved = id ?? own
  return { id: resolved, "aria-labelledby": resolved }
}

/* The data-slot comes after the spread: the part that renders IconAction, such as a MenuTrigger, sends its own through the props. */
function IconAction({
  label,
  tooltip,
  icon: Glyph,
  size = "sm",
  shortcut,
  pressed,
  onPressedChange,
  pressedStyle = "background",
  disabledReason,
  disabled,
  focusableWhenDisabled,
  delay = 400,
  strokeWidth = 1.75,
  side = "top",
  align,
  closeOnPress,
  iconClassName,
  className,
  onClick,
  ...props
}: IconActionProps) {
  const explained = disabledReason !== undefined
  const named = useOwnName(explained ? undefined : tooltip, props.id)
  return (
    <Tooltip
      delay={delay}
      shortcut={shortcut}
      type={explained ? "description" : "label"}
      closeOnPress={closeOnPress}
    >
      <TooltipTrigger
        render={
          <Button
            variant="quiet"
            size={size === "xs" ? "icon-xs" : "icon-sm"}
            aria-label={label}
            {...named}
            aria-pressed={pressed}
            disabled={explained || disabled}
            focusableWhenDisabled={focusableWhenDisabled}
            hoverableWhenDisabled={explained}
            className={cn(
              pressedStyles[pressedStyle],
              explained && "data-disabled:opacity-100",
              sizes[size],
              className,
            )}
            onClick={withToggle(onClick, pressed, onPressedChange)}
            {...props}
            data-slot="icon-action"
          />
        }
      >
        <Glyph
          aria-hidden="true"
          stroke={strokeWidth}
          className={cn("size-4", explained && "opacity-40", iconClassName)}
        />
      </TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        className="px-2 py-1 font-medium"
      >
        {disabledReason ?? tooltip ?? label}
        {shortcut && !explained && <TooltipShortcut />}
      </TooltipContent>
    </Tooltip>
  )
}

type CopyState = "idle" | "copied" | "failed"

type UseCopyOptions = {
  /** The copied text, or a function that reads it at click time. */
  text: string | (() => string)
  /** What the screen reader hears after copying, such as "Caption copied". */
  announcement?: string
  errorAnnouncement?: string
  onCopy?: (text: string) => void
}

const SETTLE_MS = 2000

/* Copying for any button: the state lasts 2 s, and `announcer` is the useAnnouncer region (null inside AnnouncerContext). */
function useCopy({
  text,
  announcement = "Copied",
  errorAnnouncement = "Couldn't copy",
  onCopy,
}: UseCopyOptions) {
  const [state, setState] = React.useState<CopyState>("idle")
  const { announce, region } = useAnnouncer("copy-announcer")
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const settle = (next: CopyState, spoken: string) => {
    setState(next)
    announce(spoken)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState("idle"), SETTLE_MS)
  }

  const copy = () => {
    void new Promise<string>((resolve) =>
      resolve(typeof text === "function" ? text() : text),
    )
      .then((value) => navigator.clipboard.writeText(value).then(() => value))
      .then(
        (value) => {
          settle("copied", announcement)
          onCopy?.(value)
        },
        () => settle("failed", errorAnnouncement),
      )
  }

  return { copy, state, announcer: region }
}

type CopyActionProps = Omit<
  IconActionProps,
  | "icon"
  | "label"
  | "pressed"
  | "onPressedChange"
  | "onClick"
  | "closeOnPress"
  | "onCopy"
> &
  UseCopyOptions & {
    label?: string
    copiedLabel?: string
    icon?: Icon
  }

/* Failure is visible too: the alert icon and the name swap for 2 s, as on success. */
function CopyAction({
  text,
  label = "Copy",
  tooltip,
  copiedLabel = "Copied",
  announcement,
  errorAnnouncement = "Couldn't copy",
  icon = IconCopy,
  onCopy,
  iconClassName,
  ...props
}: CopyActionProps) {
  const { copy, state, announcer } = useCopy({
    text,
    announcement: announcement ?? copiedLabel,
    errorAnnouncement,
    onCopy,
  })
  const look = {
    idle: { name: label, glyph: icon, tone: undefined },
    copied: {
      name: copiedLabel,
      glyph: IconCheck,
      tone: "text-status-success-text",
    },
    failed: {
      name: errorAnnouncement,
      glyph: IconAlertCircle,
      tone: "text-status-danger-text",
    },
  }[state]
  return (
    <>
      <IconAction
        {...props}
        label={look.name}
        tooltip={state === "idle" ? tooltip : undefined}
        icon={look.glyph}
        iconClassName={cn(look.tone, iconClassName)}
        closeOnPress={false}
        data-copy-state={state}
        onClick={copy}
      />
      {announcer}
    </>
  )
}

export type {
  CopyActionProps,
  CopyState,
  IconActionPressedStyle,
  IconActionProps,
  IconActionSize,
  UseCopyOptions,
}
export { CopyAction, IconAction, useCopy }
