import { cn } from "cn"
import type * as React from "react"

type TitleBarInset = number | string

type TitleBarProps = Omit<React.ComponentProps<"header">, "title"> & {
  /** The title, centered on the bar. */
  children?: React.ReactNode
  leading?: React.ReactNode
  trailing?: React.ReactNode
  /** Room at the start for the window buttons the system draws over the bar: px, or a CSS length such as `env(titlebar-area-x)`. */
  leadingInset?: TitleBarInset
  /** The same at the end, where Windows and Linux draw their window buttons. */
  trailingInset?: TitleBarInset
  /** Drags the window by the bar and its title; the controls inside stay clickable. */
  dragRegion?: boolean
}

/* Electron and installed PWAs read `app-region`, so the controls opt out; Tauri drags only from elements with its attribute. */
const DRAGS =
  "[-webkit-app-region:drag] [app-region:drag] [&_:is(button,a,input,select,textarea,label,summary,[tabindex],[contenteditable],[role=button])]:[-webkit-app-region:no-drag] [&_:is(button,a,input,select,textarea,label,summary,[tabindex],[contenteditable],[role=button])]:[app-region:no-drag]"

const insetOf = (inset: TitleBarInset) =>
  `max(0.5rem, ${typeof inset === "number" ? `${inset}px` : inset})`

function TitleBar({
  children,
  leading,
  trailing,
  leadingInset = 0,
  trailingInset = 0,
  dragRegion = false,
  className,
  ...props
}: TitleBarProps) {
  const drag = dragRegion ? { "data-tauri-drag-region": "" } : {}
  return (
    <header
      data-slot="title-bar"
      {...drag}
      className={cn(
        "grid h-10 shrink-0 grid-cols-[minmax(max-content,1fr)_minmax(0,max-content)_minmax(max-content,1fr)] items-center gap-2 border-b bg-sidebar text-sidebar-foreground select-none",
        dragRegion && DRAGS,
        className,
      )}
      {...props}
    >
      <div
        {...drag}
        data-slot="title-bar-leading"
        className="flex h-full items-center gap-1"
        style={{ paddingInlineStart: insetOf(leadingInset) }}
      >
        {leading}
      </div>
      <div
        {...drag}
        data-slot="title-bar-title"
        className="pointer-events-none flex min-w-0 justify-center text-xs font-medium text-muted-foreground"
      >
        <span className="truncate">{children}</span>
      </div>
      <div
        {...drag}
        data-slot="title-bar-trailing"
        className="flex h-full items-center justify-end gap-1"
        style={{ paddingInlineEnd: insetOf(trailingInset) }}
      >
        {trailing}
      </div>
    </header>
  )
}

export type { TitleBarInset, TitleBarProps }
export { TitleBar }
