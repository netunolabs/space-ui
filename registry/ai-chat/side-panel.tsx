"use client"

import { type Icon, IconLayoutSidebarRight, IconX } from "@tabler/icons-react"
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  type ResizableSize,
} from "@ui-sdk/react/resizable"
import { cn } from "cn"
import * as React from "react"

import { Drawer, DrawerContent } from "@/components/ui/drawer"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"

import { useControllableState, useMediaQuery, useMergedRef } from "./chat-hooks"
import { IconAction, type IconActionProps } from "./icon-action"
import { useFocusReturn, useInMotion, useWidth } from "./side-panel.hooks"

type SidePanelPresentation = "auto" | "inline" | "drawer"

type SidePanelContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  /** Opens and moves the focus to the selected tab: what an "Open" in the middle of the conversation uses. */
  show: () => void
  /** Closes the panel and returns the focus to what opened it, or to the toggle once that is gone. */
  close: () => void
  /** The panel's id while it is in the DOM, for the `aria-controls` of whatever opens it. */
  panelId?: string
  toggleRef: React.RefObject<HTMLButtonElement | null>
}

const SidePanelContext = React.createContext<SidePanelContextValue | null>(null)

function useSidePanel() {
  const context = React.useContext(SidePanelContext)
  if (!context)
    throw new Error("useSidePanel needs a <SidePanelLayout> around it.")
  return context
}

/* Outside a `SidePanelLayout`, `null`: the conversation header decides on its own whether to show the button. */
function useOptionalSidePanel() {
  return React.useContext(SidePanelContext)
}

function useDrawerMode(presentation: SidePanelPresentation) {
  const compact = useMediaQuery("(max-width: 767px)")
  return presentation === "drawer" || (presentation === "auto" && compact)
}

function percentOf(size: ResizableSize, width: number) {
  if (typeof size === "number" || size.endsWith("%"))
    return Number.parseFloat(`${size}`)
  const pixels = Number.parseFloat(size) * (size.endsWith("rem") ? 16 : 1)
  return width > 0 ? (pixels / width) * 100 : 0
}

const FOCUS_TARGET =
  '[role="tab"][aria-selected="true"], [data-slot="icon-action"]'

const focusInto = (panel: HTMLElement | null) =>
  panel?.querySelector<HTMLElement>(FOCUS_TARGET)?.focus()

/* The panel leaves `inert` on the frame after opening; once open, the focus waits for the tab the app just chose. */
function useFocusOnOpen(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
) {
  const pending = React.useRef(false)
  React.useEffect(() => {
    if (!open || !pending.current) return
    pending.current = false
    const frame = requestAnimationFrame(() => focusInto(ref.current))
    return () => cancelAnimationFrame(frame)
  }, [open, ref])
  return React.useCallback(() => {
    if (open) requestAnimationFrame(() => focusInto(ref.current))
    else pending.current = true
  }, [open, ref])
}

/* Matches the `duration-200` of PANEL_MOTION. */
const MOTION_MS = 200

const PANEL_MOTION =
  "transition-[flex-basis] duration-200 ease-out in-data-dragging:transition-none reduced-motion:transition-none"

type InlineSplitProps = {
  open: boolean
  size: number
  minSize: ResizableSize
  main: React.ReactNode
  panel?: React.ReactNode
  panelId?: string
  panelRef: React.RefObject<HTMLElement | null>
  onResize: (size: number) => void
  onCommit?: (size: number) => void
  onEscape: () => void
}

function InlineSplit({
  open,
  size,
  minSize,
  main,
  panel,
  panelId,
  panelRef,
  onResize,
  onCommit,
  onEscape,
}: InlineSplitProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const groupWidth = useWidth(ref)
  const min = Math.min(50, percentOf(minSize, groupWidth))
  const panelWidth = useWidth(panelRef)
  /* Opening or closing, the content keeps the open panel's width and the edge clips it: the text doesn't reflow every frame. */
  const contentWidth = open ? (groupWidth * size) / 100 : panelWidth
  const pinned = useInMotion(open, MOTION_MS) ? contentWidth : 0
  /* ui-sdk measures Home and End by the conversation, the first panel; here they go to the side panel's limits. */
  const edges: Record<string, number> = { Home: min, End: 100 - min }
  return (
    <div ref={ref} className="flex min-h-0 min-w-0 flex-1">
      <Resizable
        layout={open ? [100 - size, size] : [100, 0]}
        step={groupWidth > 0 ? (16 / groupWidth) * 100 : 2}
        onLayoutChange={(next, details) => {
          const panelSize = next[1] ?? 0
          if (!open) return
          if (details.reason === "collapse" || panelSize < 1) details.cancel()
          else onResize(panelSize)
        }}
        onLayoutCommit={(next) => open && onCommit?.(next[1] ?? 0)}
        className="flex min-h-0 min-w-0 flex-1"
      >
        <ResizablePanel
          minSize={minSize}
          className={cn("flex min-w-0 flex-col", PANEL_MOTION)}
        >
          {main}
        </ResizablePanel>
        <ResizableHandle
          aria-label="Side panel width"
          aria-valuetext={`Panel at ${Math.round(size)}% of the width`}
          onKeyDown={(event) => {
            const edge = edges[event.key]
            if (edge === undefined) return
            event.preventDefault()
            onResize(edge)
            onCommit?.(edge)
          }}
          className={cn(
            "relative z-10 -mx-1 w-2 shrink-0 cursor-col-resize outline-none",
            "before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-border before:transition-colors reduced-motion:before:transition-none",
            "focus-visible:before:bg-ring data-dragging:before:bg-ring data-hovering:before:bg-ring",
            !open && "hidden",
          )}
        />
        <ResizablePanel
          collapsible={!open}
          collapsedSize={0}
          minSize={minSize}
          className={cn("min-w-0 overflow-hidden", PANEL_MOTION)}
        >
          <aside
            ref={panelRef}
            id={panelId}
            aria-label="Side panel"
            data-slot="side-panel"
            className="flex h-full w-full flex-col bg-sidebar text-sm"
            style={pinned > 0 ? { width: pinned } : undefined}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.defaultPrevented) return
              event.preventDefault()
              onEscape()
            }}
          >
            {panel}
          </aside>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}

type SidePanelLayoutProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The conversation, on the left. */
  children: React.ReactNode
  /** The panel's content, usually a `SidePanel`. */
  panel?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The panel's width as a percentage, open side by side. */
  size?: number
  defaultSize?: number
  /** On every frame of the drag and every key press. */
  onSizeChange?: (size: number) => void
  /** Once, when the drag or the key ends: the time to save the width. */
  onSizeCommit?: (size: number) => void
  /** The minimum of each side, such as "320px". */
  minSize?: ResizableSize
  /** "auto" becomes a drawer below 768 px. */
  presentation?: SidePanelPresentation
}

/* The conversation always stays in the same tree: switching between drawer and side by side doesn't remount it. */
function SidePanelLayout({
  children,
  panel,
  open,
  defaultOpen = false,
  onOpenChange,
  size,
  defaultSize = 50,
  onSizeChange,
  onSizeCommit,
  minSize = "320px",
  presentation = "auto",
  className,
  ...props
}: SidePanelLayoutProps) {
  const [shown, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [shownSize, resize] = useControllableState({
    value: size,
    defaultValue: defaultSize,
    onChange: onSizeChange,
  })
  const drawer = useDrawerMode(presentation)
  const panelId = React.useId()
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const panelRef = React.useRef<HTMLElement>(null)
  const focusPanel = useFocusOnOpen(panelRef, shown && !drawer)
  const { remember, returnTarget, returnFocus } = useFocusReturn(
    shown,
    panelId,
    toggleRef,
  )
  const context = React.useMemo(
    () => ({
      open: shown,
      setOpen,
      toggleRef,
      panelId: drawer && !shown ? undefined : panelId,
      show: () => {
        if (shown) remember()
        if (!drawer) focusPanel()
        setOpen(true)
      },
      close: () => {
        setOpen(false)
        returnFocus()
      },
    }),
    [shown, setOpen, drawer, panelId, focusPanel, remember, returnFocus],
  )
  return (
    <SidePanelContext.Provider value={context}>
      <div
        data-slot="side-panel-layout"
        data-presentation={drawer ? "drawer" : "inline"}
        className={cn("flex min-h-0 min-w-0 flex-1", className)}
        {...props}
      >
        <InlineSplit
          open={shown && !drawer}
          size={shownSize}
          minSize={minSize}
          main={children}
          panel={drawer ? undefined : panel}
          panelId={drawer ? undefined : panelId}
          panelRef={panelRef}
          onResize={resize}
          onCommit={onSizeCommit}
          onEscape={context.close}
        />
        {drawer && (
          <Drawer side="right" open={shown} onOpenChange={setOpen}>
            <DrawerContent
              id={panelId}
              aria-label="Side panel"
              render={<div data-slot="side-panel" />}
              finalFocus={returnTarget}
              className="gap-0 bg-sidebar p-0 text-sm data-[side=right]:w-[min(85vw,420px)]"
            >
              {panel}
            </DrawerContent>
          </Drawer>
        )}
      </div>
    </SidePanelContext.Provider>
  )
}

type SidePanelItem = {
  value: string
  label: string
  icon?: Icon
  content: React.ReactNode
}

type SidePanelProps = {
  items?: SidePanelItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The title of the empty panel. */
  title?: string
  emptyLabel?: string
  className?: string
  /** Merged over the 16px padding and 12px gap around each item's `content`. */
  contentClassName?: string
}

const NO_ITEMS: SidePanelItem[] = []

const HEAD =
  "flex h-12 shrink-0 items-center gap-0.5 border-b pr-[11.5px] pl-2.5"

function CloseAction() {
  const { close } = useSidePanel()
  return (
    <IconAction
      label="Close panel"
      icon={IconX}
      side="bottom"
      className="ml-auto"
      onClick={close}
    />
  )
}

/* The tabs of what is open in the panel; without items, a dashed empty state. */
function SidePanel({
  items = NO_ITEMS,
  value,
  defaultValue,
  onValueChange,
  title = "Side panel",
  emptyLabel = "Nothing open here",
  className,
  contentClassName,
}: SidePanelProps) {
  if (items.length === 0)
    return (
      <div className={cn("flex h-full min-h-0 flex-col", className)}>
        <div className={HEAD}>
          <span className="truncate pl-1.5 font-medium">{title}</span>
          <CloseAction />
        </div>
        <div className="m-4 grid flex-1 place-items-center rounded-xl border border-dashed text-center text-muted-foreground">
          {emptyLabel}
        </div>
      </div>
    )
  return (
    <Tabs
      value={value}
      defaultValue={
        value === undefined ? (defaultValue ?? items[0]?.value) : undefined
      }
      onValueChange={(next) => onValueChange?.(String(next))}
      className={cn("h-full min-h-0 gap-0", className)}
    >
      <div className={HEAD}>
        <TabsList
          aria-label="Open in the panel"
          className="h-auto min-w-0 gap-0.5 bg-transparent p-0"
        >
          {() =>
            items.map(({ value: tab, label, icon: Glyph }) => (
              <TabsTab
                key={tab}
                value={tab}
                className="h-7 flex-none rounded-lg border-0 px-2 py-0 hover:bg-accent data-selected:bg-state-active"
              >
                {Glyph && <Glyph aria-hidden="true" className="size-3.5" />}
                {label}
              </TabsTab>
            ))
          }
        </TabsList>
        <CloseAction />
      </div>
      {items.map((item) => (
        <TabsPanel
          key={item.value}
          value={item.value}
          className={cn(
            "grid min-h-0 flex-1 content-start gap-3 overflow-y-auto rounded-none p-4 [scrollbar-width:thin] outline-ring focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2",
            contentClassName,
          )}
        >
          {item.content}
        </TabsPanel>
      ))}
    </Tabs>
  )
}

type SidePanelToggleProps = Omit<
  IconActionProps,
  "label" | "icon" | "pressed" | "onPressedChange"
> & { label?: string }

/* The button at the top of the conversation: opens and closes, and is where the focus falls back to when the panel closes. */
function SidePanelToggle({
  label = "Side panel",
  ref,
  ...props
}: SidePanelToggleProps) {
  const { open, setOpen, toggleRef, panelId } = useSidePanel()
  const mergedRef = useMergedRef(toggleRef, ref)
  return (
    <IconAction
      ref={mergedRef}
      label={label}
      icon={IconLayoutSidebarRight}
      side="bottom"
      pressed={open}
      aria-controls={panelId}
      onPressedChange={setOpen}
      {...props}
    />
  )
}

export type {
  SidePanelItem,
  SidePanelLayoutProps,
  SidePanelPresentation,
  SidePanelProps,
  SidePanelToggleProps,
}
export {
  SidePanel,
  SidePanelLayout,
  SidePanelToggle,
  useOptionalSidePanel,
  useSidePanel,
}
