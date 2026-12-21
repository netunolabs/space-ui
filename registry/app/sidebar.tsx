"use client"

import { IconChevronDown } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { type RenderProp, renderElement } from "@ui-sdk/react/primitive"
import { useShortcutHint } from "@ui-sdk/react/shortcuts"
import { cva } from "class-variance-authority"
import { cn } from "cn"
import * as React from "react"

import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import { Kbd } from "@/components/ui/kbd"

type SidebarVariant = "nav" | "page"

type SidebarContextValue = {
  variant: SidebarVariant
  setTitleId: React.Dispatch<React.SetStateAction<string | undefined>>
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

/* Inside a group the rows are list items; anywhere else they render bare. */
const SidebarListContext = React.createContext(false)

const sidebarVariants = cva(
  "flex h-full min-h-0 w-64 shrink-0 flex-col border-e text-sm",
  {
    variants: {
      variant: {
        nav: "bg-sidebar text-sidebar-foreground",
        page: "bg-background text-foreground",
      },
    },
    defaultVariants: { variant: "nav" },
  },
)

type SidebarProps = React.ComponentProps<"nav"> & {
  /** `nav` is the app's main menu on the sidebar gray; `page` is a page's own list on the page background. */
  variant?: SidebarVariant
}

/* Without `aria-label`, the landmark takes its name from the `SidebarTitle` inside it. */
function Sidebar({ variant = "nav", className, ...props }: SidebarProps) {
  const [titleId, setTitleId] = React.useState<string>()
  const context = React.useMemo(() => ({ variant, setTitleId }), [variant])
  return (
    <SidebarContext.Provider value={context}>
      <nav
        data-slot="sidebar"
        data-variant={variant}
        aria-labelledby={
          props["aria-label"] === undefined ? titleId : undefined
        }
        className={cn(sidebarVariants({ variant }), className)}
        {...props}
      />
    </SidebarContext.Provider>
  )
}

const headerPadding: Record<SidebarVariant, string> = {
  nav: "px-2.5",
  page: "ps-4 pe-[11.5px]",
}

/* 44px, the height of the page headers next to it, so that the bottom borders meet. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  const variant = React.useContext(SidebarContext)?.variant ?? "nav"
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 border-b",
        headerPadding[variant],
        className,
      )}
      {...props}
    />
  )
}

type SidebarTitleProps = React.ComponentProps<"h2"> & {
  /** Another heading in place of the `h2`, such as `<h1 />` when the list is the page. */
  render?: RenderProp
}

function SidebarTitle({ render, id, className, ...props }: SidebarTitleProps) {
  const ownId = React.useId()
  const titleId = id ?? ownId
  const { variant, setTitleId } = React.useContext(SidebarContext) ?? {}
  React.useLayoutEffect(() => {
    setTitleId?.(titleId)
    return () =>
      setTitleId?.((current) => (current === titleId ? undefined : current))
  }, [setTitleId, titleId])
  return renderElement(
    "h2",
    {
      "data-slot": "sidebar-title",
      id: titleId,
      className: cn(
        "min-w-0 flex-1 truncate font-medium",
        variant === "nav" && "first:ps-1.5",
        className,
      ),
      ...props,
    },
    render,
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-0.75 overflow-y-auto px-2.5 pt-2.5 pb-3 [scrollbar-width:thin] *:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "flex shrink-0 flex-col gap-0.75 border-t px-2.5 py-2",
        className,
      )}
      {...props}
    />
  )
}

const row =
  "flex h-6.5 w-full min-w-0 cursor-pointer items-center gap-2.25 rounded-[8px] ps-1.5 pe-2 text-start text-[12.5px] leading-4.5 font-medium tracking-[-0.06px] text-foreground no-underline outline-none select-none hover:bg-foreground/4 focus-visible:inset-ring-2 focus-visible:inset-ring-ring disabled:pointer-events-none disabled:opacity-50 aria-[current=page]:bg-foreground/6 aria-[current=page]:font-semibold"

const label = "min-w-0 flex-1 truncate"

function RowIcon({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      data-slot="sidebar-item-icon"
      className="grid size-4 shrink-0 place-items-center text-icon [&>svg:not([class*='size-'])]:size-4"
    >
      {children}
    </span>
  )
}

function Listed({ children }: { children: React.ReactElement }) {
  return React.useContext(SidebarListContext) ? <li>{children}</li> : children
}

type SidebarItemProps = Omit<React.ComponentProps<"a">, "children"> & {
  label: string
  /** An `AgentAvatar` or `PersonAvatar` at size 16, or a Tabler icon. */
  icon?: React.ReactNode
  /** Marks the row and sets `aria-current="page"`. */
  current?: boolean
  /** Shows a gray dot; `unreadLabel` is what a screen reader hears after the name. */
  unread?: boolean
  unreadLabel?: string
  /** After the name, such as a count or a `Kbd`. */
  end?: React.ReactNode
  /** Renders an `<a>`; without `href` or `render`, the row is a button. */
  href?: string
  /** Another element in place of the `<a>`, such as the app router's link; gets `href`, `data-slot` and the row. */
  render?: RenderProp
}

function SidebarItem({
  label: text,
  icon,
  current = false,
  unread = false,
  unreadLabel = "unread",
  end,
  href,
  render,
  className,
  ...props
}: SidebarItemProps) {
  const button = href === undefined && render === undefined
  const children = (
    <>
      {icon !== undefined && <RowIcon>{icon}</RowIcon>}
      <span className={label}>{text}</span>
      {/* The space keeps the name and the count apart in the accessible name; flex doesn't render it. */}
      {end !== undefined && " "}
      {end !== undefined && (
        <span
          data-slot="sidebar-item-end"
          className="shrink-0 text-[11.5px] font-normal text-muted-foreground tabular-nums"
        >
          {end}
        </span>
      )}
      {unread && <StatusDot tone="neutral" className="me-1 size-1.5" />}
      {unread && <span className="sr-only">, {unreadLabel}</span>}
    </>
  )
  const item = {
    href,
    type: button ? "button" : undefined,
    "data-slot": "sidebar-item",
    "aria-current": current ? "page" : undefined,
    className: cn(row, className),
    ...props,
    children,
  }
  return <Listed>{renderElement(button ? "button" : "a", item, render)}</Listed>
}

type SidebarActionProps = Omit<
  React.ComponentProps<"button">,
  "children" | "type"
> & {
  label: string
  icon?: React.ReactNode
  /** Keys such as "mod+k", shown in a `Kbd` and in `aria-keyshortcuts`. Doesn't register the key. */
  shortcut?: string
}

function SidebarAction({
  label: text,
  icon,
  shortcut,
  className,
  ...props
}: SidebarActionProps) {
  const hint = useShortcutHint(shortcut ?? "")
  return (
    <Listed>
      <button
        type="button"
        data-slot="sidebar-action"
        aria-keyshortcuts={shortcut ? hint.ariaKeyshortcuts : undefined}
        className={cn(row, className)}
        {...props}
      >
        {icon !== undefined && <RowIcon>{icon}</RowIcon>}
        <span className={label}>{text}</span>
        {shortcut && (
          <Kbd
            aria-hidden="true"
            className="bg-foreground/6 px-1.5 text-muted-foreground ring-0 pointer-coarse:hidden"
          >
            {hint.text}
          </Kbd>
        )}
      </button>
    </Listed>
  )
}

const groupLabel = "text-[11.5px] font-medium text-muted-foreground"

type SidebarGroupProps = Omit<React.ComponentProps<"div">, "children"> &
  Pick<
    React.ComponentProps<typeof Collapsible>,
    "open" | "defaultOpen" | "onOpenChange"
  > & {
    label: string
    /** A button at the end of the label row, such as an `IconAction` that adds an item. */
    action?: React.ReactNode
    /** The label becomes a button that opens and closes the group. */
    collapsible?: boolean
    /** Shown in place of the list when `children` is empty, such as `[]`. A fragment or a component counts as a row, even if it renders nothing. */
    emptyLabel?: React.ReactNode
    children?: React.ReactNode
  }

function GroupList({
  emptyLabel,
  children,
}: Pick<SidebarGroupProps, "emptyLabel" | "children">) {
  if (React.Children.toArray(children).length === 0)
    return emptyLabel === undefined ? null : (
      <p
        data-slot="sidebar-group-empty"
        className="px-1.5 py-1 text-xs text-faint-foreground"
      >
        {emptyLabel}
      </p>
    )
  return (
    <SidebarListContext.Provider value={true}>
      <ul className="flex flex-col gap-0.75">{children}</ul>
    </SidebarListContext.Provider>
  )
}

function GroupAction({ children }: { children: React.ReactNode }) {
  return !children ? null : (
    <span data-slot="sidebar-group-action" className="flex shrink-0">
      {children}
    </span>
  )
}

/* The group is named by its label; collapsed, the list leaves the DOM and Tab skips it. */
function SidebarGroup({
  label: text,
  action,
  collapsible = false,
  open,
  defaultOpen = true,
  onOpenChange,
  emptyLabel,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const labelId = React.useId()
  const group = {
    role: "group",
    "aria-labelledby": labelId,
    className: cn("mt-1.75 first:mt-0", className),
    ...props,
  }
  const list = <GroupList emptyLabel={emptyLabel}>{children}</GroupList>
  if (!collapsible)
    return (
      <div data-slot="sidebar-group" {...group}>
        <div className="flex h-7 items-center gap-1">
          <span id={labelId} className={cn(label, "px-1.5", groupLabel)}>
            {text}
          </span>
          <GroupAction>{action}</GroupAction>
        </div>
        {list}
      </div>
    )
  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      render={(part) => <div {...part} data-slot="sidebar-group" />}
      {...group}
    >
      <div className="flex h-7 items-center gap-1">
        <CollapsibleTrigger
          className={cn(
            "group/sidebar-group flex h-7 min-w-0 flex-1 cursor-pointer items-center gap-1 rounded-[9px] px-1.5 outline-none hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
            groupLabel,
          )}
        >
          <span id={labelId} className="min-w-0 truncate">
            {text}
          </span>
          {/* The arrow shows when it helps: on hover, on focus, on touch screens and while closed. */}
          <IconChevronDown
            aria-hidden="true"
            className="size-3 shrink-0 -rotate-90 transition-[rotate] duration-150 group-data-open/sidebar-group:rotate-0 reduced-motion:transition-none pointer-fine:group-data-open/sidebar-group:not-group-hover/sidebar-group:not-group-focus-visible/sidebar-group:opacity-0"
          />
        </CollapsibleTrigger>
        <GroupAction>{action}</GroupAction>
      </div>
      <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-150 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 reduced-motion:transition-none">
        {list}
      </CollapsiblePanel>
    </Collapsible>
  )
}

export type {
  SidebarActionProps,
  SidebarGroupProps,
  SidebarItemProps,
  SidebarProps,
  SidebarTitleProps,
  SidebarVariant,
}
export {
  Sidebar,
  SidebarAction,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
}
