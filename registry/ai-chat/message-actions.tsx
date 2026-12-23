"use client"

import {
  type Icon,
  IconClipboardText,
  IconDots,
  IconLink,
  IconQuote,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"
import { toast } from "@/components/ui/toast"

import { calendarDayDiff, type DateInput } from "./chat-format"
import { useHydrated, useMediaQuery } from "./chat-hooks"
import { ChatTime } from "./chat-time"
import { chatTimeText } from "./chat-time.text"
import { IconAction, type IconActionProps } from "./icon-action"
import { messageActionsText } from "./message-actions.text"

type MessageSide = "start" | "end"

/* Without hover (touch), the bar is always in view with larger targets; `touch` decides by hand. */
function useTouch(forced?: boolean) {
  const hoverless = useMediaQuery("(hover: none)")
  return forced ?? hoverless
}

type TimeOptions = { now?: DateInput; timeZone?: string }

/* Without `now`, knowing if it's today reads the clock: the time waits for hydration, or the HTML would differ at midnight. */
function useKnowsToday(now?: DateInput) {
  const hydrated = useHydrated()
  return now !== undefined || hydrated
}

function isToday(date: DateInput, { now = Date.now(), timeZone }: TimeOptions) {
  return calendarDayDiff(date, now, timeZone) === 0
}

/* "Today, 14:32" at the foot of the menu; another day, "Wed, Dec 9, 14:32". */
function useDayLabel(date: DateInput | undefined, options: TimeOptions) {
  const words = useKitText(messageActionsText)
  const formats = useKitText(chatTimeText)
  if (date === undefined) return undefined
  return isToday(date, options)
    ? words.today(formats.time(date, options))
    : formats.dayTime(date, options)
}

const MessageSideContext = React.createContext<MessageSide>("start")

type MessageActionsProps = React.ComponentProps<"div"> &
  TimeOptions & {
    /** `end` on the person's message (on the right, time first); `start` on the agent's (time at the end). */
    side?: MessageSide
    /** `hover` shows on hover or focus of the message; `always` stays in view, as on the last reply. */
    reveal?: "hover" | "always"
    /** 40px targets and a bar always in view. With no value, it follows the device's `(hover: none)`. */
    touch?: boolean
    time?: DateInput
  }

const touchTargets = cn(
  "data-touch:h-8 data-touch:gap-1",
  "data-touch:[&_[data-slot=icon-action]]:h-8 data-touch:[&_[data-slot=icon-action]]:w-10 data-touch:[&_[data-slot=icon-action]]:rounded-[10px]",
  "data-touch:[&_[data-slot=icon-action]>*]:size-5 data-touch:[&_[data-slot=icon-action]:active]:bg-accent",
  "data-touch:[&_[data-slot=icon-action][data-split=menu]]:w-7 data-touch:[&_[data-slot=icon-action][data-split=menu]>*]:size-3.5",
  "data-touch:[&_[data-slot=version-switcher]_[data-slot=icon-action]]:w-7 data-touch:[&_[data-slot=version-switcher]_[data-slot=icon-action]>*]:size-3.5",
)

/* On touch, with versions in a narrow column, the time leaves the bar: it stays at the foot of "More". */
const crowdedTime =
  "data-touch:has-data-[slot=version-switcher]:@max-[25rem]:[&>time]:hidden"

/* The strip has a fixed height below each message: appearing doesn't push the conversation. */
function MessageActions({
  side = "start",
  reveal = "hover",
  touch,
  time,
  now,
  timeZone,
  className,
  children,
  ...props
}: MessageActionsProps) {
  const touching = useTouch(touch)
  const hidden = reveal === "hover" && !touching
  const knowsToday = useKnowsToday(now)
  const clock = time !== undefined && knowsToday && (
    <ChatTime
      date={time}
      timeZone={timeZone}
      format={isToday(time, { now, timeZone }) ? "time" : "day-time"}
      className="px-1"
    />
  )
  return (
    <MessageSideContext value={side}>
      <div
        data-slot="message-actions"
        data-clipboard-ignore=""
        data-side={side}
        data-touch={touching || undefined}
        data-reveal={hidden ? "hover" : "always"}
        className={cn(
          "mt-1 flex h-6 min-w-0 items-center gap-0.5 transition-opacity duration-150 reduced-motion:transition-none",
          side === "end" ? "mr-3 justify-end self-end" : "-ml-1",
          hidden &&
            "opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 focus-within:opacity-100 has-aria-expanded:opacity-100",
          touchTargets,
          crowdedTime,
          className,
        )}
        {...props}
      >
        {side === "end" && clock}
        {children}
        {side === "start" && clock}
      </div>
    </MessageSideContext>
  )
}

type MessageActionProps = Omit<
  IconActionProps,
  | "size"
  | "pressed"
  | "onPressedChange"
  | "pressedStyle"
  | "shortcut"
  | "closeOnPress"
>

/* The bar's IconAction: 24px, tooltip below and aligned to the edge on the bar's side. */
function MessageAction({
  side = "bottom",
  align,
  ...props
}: MessageActionProps) {
  const barSide = React.useContext(MessageSideContext)
  return (
    <IconAction size="xs" side={side} align={align ?? barSide} {...props} />
  )
}

/* With no items, the "More actions" button doesn't show: the time alone doesn't make a menu. */
type MessageMoreMenuProps = TimeOptions & {
  /** When set, shows "Copy message link". */
  link?: string
  /** When set, shows "Quote in the conversation": the app puts the quote in the composer. */
  onQuote?: () => void
  /** When set, shows "Copy as plain text". */
  plainText?: string | (() => string)
  /** The message time, at the foot of the menu. */
  time?: DateInput
  side?: MessageSide
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Extra items, between the copy ones and the footer. */
  children?: React.ReactNode
}

/* Copying from the menu confirms in a toast: the menu closes and the button has nowhere to show the check. */
async function copyFromMenu(text: string, done: string, failed: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(done)
  } catch {
    toast.error(failed)
  }
}

type MessageMenuCopyItemProps = {
  /** The copied text, or a function that reads it when chosen. */
  text: string | (() => string)
  icon: Icon
  /** The confirmation toast, such as "Copied with the sources". */
  done?: string
  children: React.ReactNode
}

/* A copy item for "More", for the app's extras (such as "Copy with sources"). */
function MessageMenuCopyItem({
  text,
  icon: Glyph,
  done,
  children,
}: MessageMenuCopyItemProps) {
  const words = useKitText(messageActionsText)
  return (
    <MenuItem
      onSelect={() =>
        copyFromMenu(
          typeof text === "function" ? text() : text,
          done ?? words.copied,
          words.copyFailed,
        )
      }
    >
      <MenuItemIcon>
        <Glyph stroke={1.75} />
      </MenuItemIcon>
      {children}
    </MenuItem>
  )
}

function MessageMoreMenu({
  link,
  onQuote,
  plainText,
  time,
  now,
  timeZone,
  side = "start",
  children,
  ...props
}: MessageMoreMenuProps) {
  const words = useKitText(messageActionsText)
  const knowsToday = useKnowsToday(now)
  const day = useDayLabel(time, { now, timeZone })
  const empty =
    link === undefined && !onQuote && plainText === undefined && !children
  if (empty) return null
  return (
    <Menu {...props}>
      <MenuTrigger
        render={
          <MessageAction
            label={words.more}
            tooltip={words.moreTip}
            align={side}
            icon={IconDots}
            className="aria-expanded:bg-accent aria-expanded:text-foreground"
          />
        }
      />
      <MenuContent
        align={side}
        className="min-w-56 border-0 font-medium shadow-popover"
      >
        {link !== undefined && (
          <MessageMenuCopyItem
            text={link}
            icon={IconLink}
            done={words.linkCopied}
          >
            {words.copyLink}
          </MessageMenuCopyItem>
        )}
        {onQuote && (
          <MenuItem onSelect={onQuote}>
            <MenuItemIcon>
              <IconQuote stroke={1.75} />
            </MenuItemIcon>
            {words.quote}
          </MenuItem>
        )}
        {plainText !== undefined && (
          <MessageMenuCopyItem text={plainText} icon={IconClipboardText}>
            {words.copyPlain}
          </MessageMenuCopyItem>
        )}
        {children}
        {day !== undefined && knowsToday && (
          <>
            <MenuSeparator />
            <div
              role="none"
              className="px-2 py-1 text-xs font-normal text-faint-foreground tabular-nums"
            >
              {day}
            </div>
          </>
        )}
      </MenuContent>
    </Menu>
  )
}

export type {
  MessageActionProps,
  MessageActionsProps,
  MessageMenuCopyItemProps,
  MessageMoreMenuProps,
  MessageSide,
}
export {
  MessageAction,
  MessageActions,
  MessageMenuCopyItem,
  MessageMoreMenu,
  messageActionsText,
}
