"use client"

import {
  IconArrowUp,
  IconBookmark,
  IconCalendarTime,
  IconChevronDown,
  IconCornerDownRight,
  IconPlayerStopFilled,
} from "@tabler/icons-react"
import { useShortcutHint } from "@ui-sdk/react/shortcuts"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { useKitText } from "@/components/ui/kit-text"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Spinner } from "./activity-motion"
import { useChange, useControllableState } from "./chat-hooks"
import { useComposer } from "./composer"
import { keepEditorFocus, useChoiceFocus } from "./composer.hooks"
import { menuPanel, oneLineTip, sheetItem } from "./composer.parts"
import { sendButtonText } from "./send-button.text"

type SendOption = "now" | "later" | "draft"

type SendMode = "send" | "queue" | "sending" | "stop"

type SendButtonProps = {
  /** There is text or an attachment in the draft. */
  hasDraft?: boolean
  /** The agent is working: without a draft the button becomes stop; with a draft, it queues. */
  working?: boolean
  /** A request is waiting for an answer: whatever is sent goes after it. */
  pendingRequest?: boolean
  sending?: boolean
  /** Attachments still uploading: sending waits for them. Goes with the Composer's `canSubmit={false}`. */
  uploading?: boolean
  /** The stop tooltip, such as "Stop Paid media". */
  stopHint?: string
  /** Phone: 40px, without the options segment; holding the button opens the options in a sheet. */
  touch?: boolean
  /** `false` leaves only the send button: no options segment and nothing on a long press. */
  options?: boolean
  onSend?: () => void
  onStop?: () => void
  onOption?: (option: SendOption) => void
  menuOpen?: boolean
  defaultMenuOpen?: boolean
  onMenuOpenChange?: (open: boolean) => void
  /** Where the focus goes when the menu closes. In the Composer, the editor after a choice. */
  finalFocus?: React.ComponentProps<typeof MenuContent>["finalFocus"]
  className?: string
}

type Look = {
  mode: SendMode
  label: string
  hint: string
  disabled?: boolean
  keys?: string
}

type Words = typeof sendButtonText.defaults

type LookInput = Pick<
  SendButtonProps,
  | "hasDraft"
  | "working"
  | "pendingRequest"
  | "sending"
  | "uploading"
  | "stopHint"
> & { nowKeys: string; words: Words }

function lookOf(input: LookInput): Look {
  const { hasDraft, working, pendingRequest, sending, uploading, words } = input
  if (sending)
    return { mode: "sending", label: words.sending, hint: words.sendingHint }
  if (working && !hasDraft)
    return {
      mode: "stop",
      label: words.stop,
      hint: input.stopHint ?? words.stop,
    }
  if (uploading)
    return {
      mode: "send",
      label: words.uploading,
      hint: words.uploadingHint,
      disabled: true,
    }
  if (!hasDraft)
    return {
      mode: "send",
      label: words.send,
      hint: words.empty,
      disabled: true,
    }
  if (pendingRequest || working) {
    const hint = pendingRequest
      ? words.afterRequestHint
      : words.queueHint(input.nowKeys)
    const keys = "enter mod+enter"
    return { mode: "queue", label: words.queue, hint, keys }
  }
  return {
    mode: "send",
    label: words.send,
    hint: words.sendHint,
    keys: "enter",
  }
}

const menuItem = cn(
  "h-8 rounded-lg py-0 font-medium [&_svg:not([class*='text-'])]:text-icon",
  sheetItem,
)

function SendIcon({ mode, touch }: { mode: SendMode; touch?: boolean }) {
  const size = touch ? "size-5" : "size-4"
  if (mode === "sending") return <Spinner className={size} />
  if (mode === "stop")
    return (
      <IconPlayerStopFilled
        aria-hidden="true"
        className={touch ? "size-4" : "size-3.5"}
      />
    )
  return <IconArrowUp aria-hidden="true" stroke={2} className={size} />
}

type SendMenuProps = Pick<SendButtonProps, "onOption" | "finalFocus"> & {
  split: boolean
  sheet: boolean
  working: boolean
  nowKeys: string
  open: boolean
  onOpenChange: (open: boolean) => void
  anchor: HTMLSpanElement | null
}

function SendMenu({
  split,
  sheet,
  working,
  nowKeys,
  onOption,
  open,
  onOpenChange,
  finalFocus,
  anchor,
}: SendMenuProps) {
  const words = useKitText(sendButtonText)
  return (
    <Menu
      open={open}
      onOpenChange={(next) => onOpenChange(next)}
      onAction={(value) => onOption?.(value as SendOption)}
      presentation={sheet ? "sheet" : undefined}
    >
      <MenuTrigger
        render={<Button size="icon-sm" data-slot="send-options" />}
        aria-label={words.options}
        inert={!split}
        tabIndex={split ? undefined : -1}
        onMouseDown={keepEditorFocus}
        className={cn(
          "h-8 w-0 overflow-hidden rounded-l-none rounded-r-md shadow-[inset_1px_0_0_color-mix(in_oklab,var(--primary-foreground)_16%,transparent)] transition-[width,background-color] duration-150 ease-out reduced-motion:transition-none",
          "data-open:bg-[color-mix(in_oklab,var(--primary)_86%,var(--black))] [&_svg]:opacity-60 hover:[&_svg]:opacity-100 data-open:[&_svg]:opacity-100",
          split && "w-5",
        )}
      >
        <IconChevronDown aria-hidden="true" className="size-3" />
      </MenuTrigger>
      <MenuContent
        side="top"
        align="end"
        sideOffset={6}
        anchor={anchor}
        finalFocus={finalFocus}
        grabber
        className={menuPanel}
      >
        {working && (
          <MenuItem value="now" className={menuItem}>
            <IconCornerDownRight />
            {words.now}
            {!sheet && <Kbd className="ml-auto">{nowKeys}</Kbd>}
          </MenuItem>
        )}
        <MenuItem value="later" className={menuItem}>
          <IconCalendarTime />
          {words.later}
        </MenuItem>
        <MenuItem value="draft" className={menuItem}>
          <IconBookmark />
          {words.draft}
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

const HOLD_MS = 500
const HOLD_SLOP = 10

/* Holding on touch opens the options and the final click doesn't send. It may not come: a new
   touch or key clears the mark, even without the hold. */
function useLongPress(enabled: boolean, onHold: () => void) {
  const timer = React.useRef(0)
  const origin = React.useRef<{ x: number; y: number } | null>(null)
  const held = React.useRef(false)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const cancel = () => {
    window.clearTimeout(timer.current)
    origin.current = null
  }
  const release = () => {
    held.current = false
  }
  const handlers = {
    onKeyDown: release,
    onPointerDown: (event: React.PointerEvent) => {
      release()
      origin.current = { x: event.clientX, y: event.clientY }
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        held.current = true
        onHold()
      }, HOLD_MS)
    },
    onPointerMove: (event: React.PointerEvent) => {
      const from = origin.current
      const moved = from
        ? Math.hypot(event.clientX - from.x, event.clientY - from.y)
        : 0
      if (moved > HOLD_SLOP) cancel()
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
  }
  const consume = () => {
    const was = held.current
    held.current = false
    return was
  }
  const idle = { onKeyDown: release, onPointerDown: release }
  return { handlers: enabled ? handlers : idle, consume }
}

type Segment = { touch?: boolean; options: boolean }

function mainButtonProps(look: Look, keys: string, segment: Segment) {
  const busy = look.mode === "sending"
  const { touch, options } = segment
  const sends = look.mode === "send" || look.mode === "queue"
  const split = sends && options && !touch
  return {
    "aria-label": look.label,
    "aria-disabled": look.disabled || busy || undefined,
    "aria-busy": busy || undefined,
    "aria-keyshortcuts": look.keys ? keys : undefined,
    className: cn(
      touch ? "rounded-[10px]" : "rounded-md",
      look.disabled &&
        "opacity-50 hover:bg-primary aria-disabled:cursor-default",
      split && !look.disabled && "rounded-r-none",
    ),
  }
}

/* Disabled, it stays focusable (aria-disabled) so the tooltip gives the reason; pressing it announces the reason. */
function SendButton({
  touch,
  options = true,
  onSend,
  onStop,
  onOption,
  menuOpen,
  defaultMenuOpen,
  onMenuOpenChange,
  finalFocus,
  className,
  ...state
}: SendButtonProps) {
  const composer = useComposer()
  const [wrapper, setWrapper] = React.useState<HTMLSpanElement | null>(null)
  const main = React.useRef<HTMLButtonElement>(null)
  const now = useShortcutHint("mod+enter")
  const words = useKitText(sendButtonText)
  const look = lookOf({ ...state, nowKeys: now.text, words })
  const keys = useShortcutHint(look.keys ?? "enter")
  const sends = look.mode === "send" || look.mode === "queue"
  const offers = options && sends && !look.disabled
  const [open, setOpen] = useControllableState({
    value: menuOpen,
    defaultValue: defaultMenuOpen ?? false,
    onChange: onMenuOpenChange,
  })
  const focus = useChoiceFocus(
    composer?.editor,
    touch ? () => main.current : undefined,
  )
  const hold = useLongPress(Boolean(touch) && offers, () => setOpen(true))
  useChange(look.mode, () => composer?.announce(look.label))
  const press = () => {
    if (hold.consume() || look.mode === "sending") return
    if (look.disabled) composer?.announce(look.hint)
    else if (look.mode === "stop") onStop?.()
    else onSend?.()
  }
  return (
    <span
      ref={setWrapper}
      data-slot="send-button"
      data-mode={look.mode}
      className={cn("relative inline-flex shrink-0", className)}
    >
      <Tooltip delay={400}>
        <TooltipTrigger
          render={
            <Button
              ref={main}
              size={touch ? "icon-lg" : "icon-sm"}
              variant={look.mode === "stop" ? "raised" : "default"}
            />
          }
          {...mainButtonProps(look, keys.ariaKeyshortcuts, { touch, options })}
          onMouseDown={keepEditorFocus}
          onClick={press}
          {...hold.handlers}
        >
          <SendIcon mode={look.mode} touch={touch} />
        </TooltipTrigger>
        <TooltipContent side="top" align="end" className={oneLineTip}>
          {look.hint}
        </TooltipContent>
      </Tooltip>
      {options && (
        <SendMenu
          anchor={wrapper}
          split={offers && !touch}
          sheet={Boolean(touch)}
          working={look.mode === "queue" && Boolean(state.working)}
          nowKeys={now.text}
          onOption={(option) => {
            focus.chosen()
            onOption?.(option)
          }}
          open={open}
          onOpenChange={(next) => {
            if (next) focus.opened()
            setOpen(next)
          }}
          finalFocus={finalFocus ?? focus.finalFocus}
        />
      )}
    </span>
  )
}

export type { SendButtonProps, SendMode, SendOption }
export { SendButton, sendButtonText }
