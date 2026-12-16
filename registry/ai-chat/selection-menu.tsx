"use client"

import { type Icon, IconCopy, IconQuote, IconWand } from "@tabler/icons-react"
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@ui-sdk/react/toolbar"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import { useChange, useMergedRef } from "./chat-hooks"
import { useCopy } from "./icon-action"
import { clipboardText, copyCleanText } from "./mention-pill"

type SelectionAction = "quote" | "adjust" | "copy"

type SelectionMenuProps = Omit<React.ComponentProps<"div">, "onCopy"> & {
  /** "Quote in the conversation": the app puts the excerpt as a quote in the message field. */
  onQuote?: (text: string) => void
  /** "Request changes": the app puts the quote and "Change this excerpt: " in the field. */
  onAdjust?: (text: string) => void
  onCopy?: (text: string) => void
  /** The disabled action and the reason, which becomes the `title`: `{ adjust: "Wait for the agent to finish" }`. */
  disabledActions?: Partial<Record<SelectionAction, string>>
  /** Opens 24px below the last line, with 36px buttons. Without a value, it follows the last touch in the area. */
  touch?: boolean
  onOpenChange?: (open: boolean) => void
}

type Picked = { range: Range; text: string }

const EDGE = 8

function place(bar: HTMLElement, range: Range, touch: boolean) {
  const lines = range.getClientRects()
  const rect =
    touch && lines.length > 0
      ? lines[lines.length - 1]
      : range.getBoundingClientRect()
  const { offsetWidth: width, offsetHeight: height } = bar
  const centered = rect.left + rect.width / 2 - width / 2
  const left = Math.max(
    EDGE,
    Math.min(centered, window.innerWidth - width - EDGE),
  )
  const above = rect.top - height - 6
  const below = touch || above < EDGE
  bar.style.left = `${left}px`
  bar.style.top = `${below ? rect.bottom + (touch ? 24 : 6) : above}px`
  bar.dataset.side = below ? "bottom" : "top"
}

const within = (rect: DOMRect, top: number, bottom: number) =>
  rect.bottom > top && rect.top < bottom

/* The excerpt only counts with both ends inside the area: a selection across messages doesn't open the menu. */
function useSelectionIn(
  area: React.RefObject<HTMLElement | null>,
  bar: React.RefObject<HTMLElement | null>,
) {
  const [picked, setPicked] = React.useState<Picked | null>(null)
  React.useEffect(() => {
    const onChange = () => {
      const selection = document.getSelection()
      const root = area.current
      const inside =
        root &&
        selection &&
        selection.rangeCount > 0 &&
        !selection.isCollapsed &&
        root.contains(selection.anchorNode) &&
        root.contains(selection.focusNode)
      if (inside) {
        const range = selection.getRangeAt(0).cloneRange()
        setPicked({ range, text: clipboardText(range) })
      } else if (!bar.current?.contains(document.activeElement)) setPicked(null)
    }
    document.addEventListener("selectionchange", onChange)
    return () => document.removeEventListener("selectionchange", onChange)
  }, [area, bar])
  return [picked, setPicked] as const
}

type Dismiss = { clear?: boolean }

/* Closes on Esc, on a click outside and when the excerpt leaves the screen or the scroll area that holds it. */
function useDismiss(
  picked: Picked | null,
  touch: boolean,
  refs: {
    area: React.RefObject<HTMLElement | null>
    bar: React.RefObject<HTMLElement | null>
  },
  dismiss: (options?: Dismiss) => void,
) {
  React.useEffect(() => {
    if (!picked) return
    const { area, bar } = refs
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented)
        dismiss({ clear: true })
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (!bar.current?.contains(target) && !area.current?.contains(target))
        dismiss()
    }
    const onScroll = (event: Event) => {
      const rect = picked.range.getBoundingClientRect()
      const { target } = event
      const box =
        target instanceof Element &&
        target.contains(picked.range.commonAncestorContainer)
          ? target.getBoundingClientRect()
          : null
      if (
        !within(rect, 0, window.innerHeight) ||
        (box && !within(rect, box.top, box.bottom))
      )
        dismiss()
      else if (bar.current) place(bar.current, picked.range, touch)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    window.addEventListener("scroll", onScroll, true)
    window.addEventListener("resize", onScroll)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", onScroll)
    }
  }, [picked, touch, refs, dismiss])
}

const button =
  "inline-flex h-7 items-center gap-1 rounded-md px-2 text-[13px] font-medium whitespace-nowrap text-foreground outline-none hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring aria-disabled:opacity-45 aria-disabled:hover:bg-transparent [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:text-icon"

const touchButton = "h-9 px-2.5 [&>svg]:size-4"

type ActionButtonProps = {
  icon: Icon
  label: string
  reason?: string
  touch: boolean
  onPress: () => void
}

function ActionButton({
  icon: Glyph,
  label,
  reason,
  touch,
  onPress,
}: ActionButtonProps) {
  return (
    <ToolbarButton
      disabled={reason !== undefined}
      title={reason}
      className={cn(button, touch && touchButton)}
      onClick={onPress}
    >
      <Glyph aria-hidden="true" stroke={1.75} />
      {label}
    </ToolbarButton>
  )
}

const separator = "mx-0.5 h-4 w-px shrink-0 bg-border"

const actions: { action: SelectionAction; icon: Icon; label: string }[] = [
  { action: "quote", icon: IconQuote, label: "Quote in the conversation" },
  { action: "adjust", icon: IconWand, label: "Request changes" },
  { action: "copy", icon: IconCopy, label: "Copy" },
]

type SelectionBarProps = {
  ref: React.Ref<HTMLDivElement>
  touch: boolean
  disabledActions?: SelectionMenuProps["disabledActions"]
  onAction: (action: SelectionAction) => void
  onFocus: (event: React.FocusEvent<HTMLDivElement>) => void
}

/* Stays mounted and only leaves the top layer: the discrete `display` and `overlay` let the exit animate. */
const barMotion =
  "transition-[opacity,scale,display,overlay] transition-discrete duration-100 ease-out not-open:hidden not-open:scale-[0.97] not-open:opacity-0 starting:scale-[0.97] starting:opacity-0 reduced-motion:transition-none"

function SelectionBar({
  ref,
  touch,
  disabledActions,
  onAction,
  onFocus,
}: SelectionBarProps) {
  return (
    <Toolbar
      ref={ref}
      popover="manual"
      aria-label="Excerpt actions"
      data-slot="selection-menu-bar"
      data-touch={touch || undefined}
      className={cn(
        "fixed inset-auto m-0 flex items-center gap-0.5 overflow-visible rounded-lg border-0 bg-popover p-0.5 text-popover-foreground shadow-popover",
        barMotion,
      )}
      onMouseDown={(event) => event.preventDefault()}
      onFocus={onFocus}
    >
      {actions.map(({ action, icon, label }, index) => (
        <React.Fragment key={action}>
          {index > 0 && <ToolbarSeparator className={separator} />}
          <ActionButton
            icon={icon}
            label={touch && action === "quote" ? "Mention" : label}
            reason={disabledActions?.[action]}
            touch={touch}
            onPress={() => onAction(action)}
          />
        </React.Fragment>
      ))}
    </Toolbar>
  )
}

/* The menu leaves with the focus inside: it goes back to whoever had it before, or to the area itself. */
function restoreFocus(before: HTMLElement | null, area: HTMLElement | null) {
  const target = before?.isConnected ? before : area
  if (target === area && area && !area.hasAttribute("tabindex"))
    area.tabIndex = -1
  target?.focus({ preventScroll: true })
}

const spoken: Record<SelectionAction, string> = {
  quote: "Excerpt quoted",
  adjust: "Excerpt quoted with a change request",
  copy: "",
}

/* Wraps the agent's reply. The menu doesn't take the focus: clicking it doesn't
   undo the selection, and Tab reaches it after the text. */
function SelectionMenu({
  onQuote,
  onAdjust,
  onCopy,
  disabledActions,
  touch,
  onOpenChange,
  className,
  children,
  onPointerDown,
  ref,
  ...props
}: SelectionMenuProps) {
  const area = React.useRef<HTMLDivElement>(null)
  const areaRef = useMergedRef(area, ref)
  const bar = React.useRef<HTMLDivElement>(null)
  const [pointer, setPointer] = React.useState("mouse")
  const [picked, setPicked] = useSelectionIn(area, bar)
  const { announce: say, region } = useAnnouncer("selection-menu-announcer")
  const returnTo = React.useRef<HTMLElement | null>(null)
  const coarse = touch ?? pointer === "touch"
  const refs = React.useMemo(() => ({ area, bar }), [])
  const dismiss = React.useCallback(
    ({ clear }: Dismiss = {}) => {
      if (bar.current?.contains(document.activeElement))
        restoreFocus(returnTo.current, area.current)
      if (clear) document.getSelection()?.removeAllRanges()
      setPicked(null)
    },
    [setPicked],
  )
  useDismiss(picked, coarse, refs, dismiss)
  useChange(picked !== null, (open) => onOpenChange?.(open))
  const copier = useCopy({
    text: () => picked?.text ?? "",
    announcement: "Excerpt copied",
    onCopy,
  })

  React.useLayoutEffect(() => {
    const element = bar.current
    if (!element) return
    const shown = element.matches(":popover-open")
    if (!picked) {
      if (shown) element.hidePopover()
      return
    }
    if (!shown) element.showPopover()
    place(element, picked.range, coarse)
  }, [picked, coarse])

  const onAction = (action: SelectionAction) => {
    if (!picked) return
    if (action === "quote") onQuote?.(picked.text)
    if (action === "adjust") onAdjust?.(picked.text)
    if (action === "copy") copier.copy()
    if (spoken[action]) say(spoken[action])
    dismiss({ clear: true })
  }

  return (
    <div
      ref={areaRef}
      data-slot="selection-menu"
      className={cn(
        "outline-none selection:bg-status-info/24 selection:text-foreground",
        className,
      )}
      onCopy={copyCleanText}
      onPointerDown={(event) => {
        setPointer(event.pointerType)
        onPointerDown?.(event)
      }}
      {...props}
    >
      {children}
      <SelectionBar
        ref={bar}
        touch={coarse}
        disabledActions={disabledActions}
        onAction={onAction}
        onFocus={(event) => {
          const from = event.relatedTarget
          if (from instanceof HTMLElement && !bar.current?.contains(from))
            returnTo.current = from
        }}
      />
      {copier.announcer}
      {region}
    </div>
  )
}

export type { SelectionAction, SelectionMenuProps }
export { SelectionMenu }
