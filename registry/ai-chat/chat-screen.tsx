"use client"

import { cn } from "cn"
import * as React from "react"

import { useMergedRef } from "./chat-hooks"
import { SidePanelLayout, type SidePanelLayoutProps } from "./side-panel"

const MOBILE_MAX = 767
const COMPACT_MAX = 416

/** The screen layout. Inside it, `AgentHeader` folds its actions into ⋯ when `mobile`. */
type ChatScreenLayout = {
  /** Up to 767px of the screen's own width, or `ChatScreen`'s `mobile`: 12px edges and full-width bubbles. */
  mobile: boolean
  /** Up to 416px tall: the composer becomes a single line. */
  compact: boolean
}

const ChatScreenContext = React.createContext<ChatScreenLayout>({
  mobile: false,
  compact: false,
})

function useChatScreenLayout() {
  return React.useContext(ChatScreenContext)
}

type Jump = () => void

const JumpContext = React.createContext<((jump: Jump) => () => void) | null>(
  null,
)

/* The column in the screen body registers the scroll to the end that Alt+End calls; a column in the panel stays out. */
function useChatScreenJump(jump: Jump) {
  const register = React.useContext(JumpContext)
  React.useEffect(() => register?.(jump), [register, jump])
}

function useMeasuredLayout(ref: React.RefObject<HTMLDivElement | null>) {
  const [layout, setLayout] = React.useState<ChatScreenLayout>({
    mobile: false,
    compact: false,
  })
  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const sync = () => {
      const { width, height } = node.getBoundingClientRect()
      const mobile = width <= MOBILE_MAX
      const compact = height <= COMPACT_MAX
      setLayout((prev) =>
        prev.mobile === mobile && prev.compact === compact
          ? prev
          : { mobile, compact },
      )
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return layout
}

/* The composer's + menu keeps hidden file inputs before the field: focus skips them. */
const FIELD =
  "textarea, input:not([type=hidden], [type=file]), [contenteditable=true]"
const FOCUSABLE =
  "button:not([disabled]), [href], input:not([type=hidden], [type=file]), textarea, select, [tabindex]:not([tabindex='-1'])"

function focusIn(root: HTMLElement, slot: string, selector: string) {
  const target = root
    .querySelector(`[data-slot="${slot}"]`)
    ?.querySelector<HTMLElement>(selector)
  target?.focus()
  return target != null && document.activeElement === target
}

/* ⌘/Ctrl L focuses the composer, Alt End goes to the last reply, Alt A focuses the request. `code` because
   on a Mac Alt A types another letter. */
function runShortcut(
  root: HTMLElement,
  event: KeyboardEvent,
  jump: () => boolean,
) {
  const mod = event.metaKey || event.ctrlKey
  if (mod && !event.altKey && event.key.toLowerCase() === "l")
    return focusIn(root, "chat-screen-composer", FIELD)
  if (!event.altKey || mod) return false
  if (event.key === "End") return jump()
  if (event.code === "KeyA")
    return focusIn(root, "chat-screen-banner", FOCUSABLE)
  return false
}

/* Outside the screen, it only responds with focus on the body and a single screen on the page. */
function ownsShortcut(root: HTMLElement, event: KeyboardEvent, page: boolean) {
  if (event.defaultPrevented || event.isComposing || event.repeat) return false
  if (event.shiftKey) return false
  const target = event.target as Node
  if (root.contains(target)) return true
  return (
    page &&
    target === document.body &&
    document.querySelectorAll('[data-slot="chat-screen"]').length === 1
  )
}

const BANNER_KEYS = "Alt+A"

/* Alt+A belongs to the screen, not the banner: it announces the key on the control the shortcut focuses, and follows request changes. */
function useBannerKeys() {
  return React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    let marked: HTMLElement | null = null
    const sync = () => {
      const next = node.querySelector<HTMLElement>(FOCUSABLE)
      if (next === marked) return
      if (marked?.getAttribute("aria-keyshortcuts") === BANNER_KEYS)
        marked.removeAttribute("aria-keyshortcuts")
      marked = next
      if (next && !next.hasAttribute("aria-keyshortcuts"))
        next.setAttribute("aria-keyshortcuts", BANNER_KEYS)
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(node, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])
}

type ScreenMainProps = {
  header?: React.ReactNode
  children?: React.ReactNode
  banner?: React.ReactNode
  composer?: React.ReactNode
  mobile: boolean
  register: (jump: Jump) => () => void
}

function ScreenMain({
  header,
  children,
  banner,
  composer,
  mobile,
  register,
}: ScreenMainProps) {
  const bannerKeys = useBannerKeys()
  return (
    <div
      data-slot="chat-screen-main"
      className="relative flex min-h-0 min-w-0 flex-1 flex-col"
    >
      {header}
      <div
        data-slot="chat-screen-body"
        className="relative flex min-h-0 flex-1 flex-col"
      >
        <JumpContext.Provider value={register}>{children}</JumpContext.Provider>
      </div>
      {(banner || composer) && (
        <div
          data-slot="chat-screen-footer"
          className={cn(
            "relative z-20 shrink-0 bg-background px-4 pb-3",
            mobile && "px-3 pb-2.5",
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-6 h-6 bg-linear-to-b from-transparent to-background"
          />
          <div className="mx-auto w-full max-w-182">
            {banner && (
              <div
                ref={bannerKeys}
                data-slot="chat-screen-banner"
                className="mb-2"
              >
                {banner}
              </div>
            )}
            <div data-slot="chat-screen-composer">{composer}</div>
          </div>
        </div>
      )}
    </div>
  )
}

type ChatScreenProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The 48px top bar: the `AgentHeader`. */
  header?: React.ReactNode
  /** The conversation (`ConversationColumn`) or the empty conversation. */
  children?: React.ReactNode
  /** The request waiting for the person, right above the composer. */
  banner?: React.ReactNode
  /** As a function, it gets the measured layout and switches to the compact composer in a short area. */
  composer?: React.ReactNode | ((layout: ChatScreenLayout) => React.ReactNode)
  /** The side panel (`SidePanel`): the screen mounts the `SidePanelLayout`, and the `AgentHeader` button opens it. */
  panel?: React.ReactNode
  /** The panel state: open, width and drawer (`open`, `defaultOpen`, `size`, `presentation`…). */
  panelLayout?: Omit<SidePanelLayoutProps, "children" | "panel">
  /** Focuses the composer on mount, as when the conversation opens from the sidebar. */
  autoFocusComposer?: boolean
  /** Forces the phone (or desktop) layout; without it, the screen width decides. Pass it when the sidebar becomes a Drawer. */
  mobile?: boolean
  /** With `false`, the shortcuts only work with focus inside the screen; the browser keeps ⌘/Ctrl L when the body has focus. */
  pageShortcuts?: boolean
}

function ChatScreen({
  header,
  children,
  banner,
  composer,
  panel,
  panelLayout,
  autoFocusComposer = false,
  mobile,
  pageShortcuts = true,
  className,
  ref,
  ...props
}: ChatScreenProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(rootRef, ref)
  const measured = useMeasuredLayout(rootRef)
  const layout = React.useMemo(
    () => ({ mobile: mobile ?? measured.mobile, compact: measured.compact }),
    [mobile, measured],
  )
  const jumpRef = React.useRef<Jump | null>(null)
  const register = React.useCallback((jump: Jump) => {
    jumpRef.current = jump
    return () => {
      if (jumpRef.current === jump) jumpRef.current = null
    }
  }, [])

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const jump = () => {
      jumpRef.current?.()
      return jumpRef.current !== null
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!ownsShortcut(root, event, pageShortcuts)) return
      if (runShortcut(root, event, jump)) event.preventDefault()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [pageShortcuts])

  React.useEffect(() => {
    const root = rootRef.current
    if (autoFocusComposer && root) focusIn(root, "chat-screen-composer", FIELD)
  }, [autoFocusComposer])

  const content = typeof composer === "function" ? composer(layout) : composer
  const main = (
    <ScreenMain
      header={header}
      banner={banner}
      composer={content}
      mobile={layout.mobile}
      register={register}
    >
      {children}
    </ScreenMain>
  )
  return (
    <ChatScreenContext.Provider value={layout}>
      <div
        ref={mergedRef}
        data-slot="chat-screen"
        data-mobile={layout.mobile || undefined}
        data-compact={layout.compact || undefined}
        className={cn(
          "relative isolate flex h-full min-h-0 w-full min-w-0 overflow-hidden bg-background text-sm text-foreground",
          className,
        )}
        {...props}
      >
        {panel ? (
          <SidePanelLayout panel={panel} {...panelLayout}>
            {main}
          </SidePanelLayout>
        ) : (
          main
        )}
      </div>
    </ChatScreenContext.Provider>
  )
}

export type { ChatScreenLayout, ChatScreenProps }
export { ChatScreen, useChatScreenJump, useChatScreenLayout }
