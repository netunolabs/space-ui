import { IconChevronRight } from "@tabler/icons-react"
import { cn } from "cn"
import { type ReactNode, useEffect, useId, useRef, useState } from "react"
import { NavLink, useLocation } from "react-router"

import {
  guides,
  type NavLink as Link,
  modules,
  type NavModule,
  type NavSection,
} from "~/content/nav"
import { KitIcon } from "~/ui/kit-icon"

type SidebarProps = { onNavigate?: () => void }

/* A longer module opens with only the section of the current page, or it would push the others off the screen. */
const LONG_MODULE = 40

// Scrolls only the sidebar box, and only when the active item is outside it: `scrollIntoView` would scroll the page too.
function reveal(item: HTMLElement) {
  const container = item.closest<HTMLElement>("[data-sidebar-scroll]")
  if (!container) return
  const box = container.getBoundingClientRect()
  const rect = item.getBoundingClientRect()
  if (rect.top >= box.top && rect.bottom <= box.bottom) return
  container.scrollTop += rect.top - box.top - (box.height - rect.height) / 2
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation()
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const current = root.current?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    )
    if (current) reveal(current)
  }, [pathname])

  return (
    <nav ref={root} aria-label="Documentation" className="px-3 py-6">
      <p className="eyebrow mb-2 px-3 text-muted-foreground">Get started</p>
      <SidebarLinks links={guides} onNavigate={onNavigate} />
      <p className="eyebrow mt-8 mb-2 px-3 text-muted-foreground">Components</p>
      <ul className="space-y-1">
        {modules.map((module) => (
          <li key={module.kit}>
            <SidebarModule module={module} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </nav>
  )
}

function SidebarLinks({ links, onNavigate }: { links: Link[] } & SidebarProps) {
  return (
    <ul className="space-y-px">
      {links.map((link) => (
        <li key={link.href}>
          <SidebarLink link={link} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  )
}

function SidebarLink({ link, onNavigate }: { link: Link } & SidebarProps) {
  return (
    <NavLink
      to={link.href}
      end
      title={link.shortTitle && link.title}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "flex min-h-8 items-center rounded-lg px-3 py-1.5 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
          isActive
            ? "bg-accent font-medium text-accent-foreground"
            : "text-muted-foreground hover:bg-soft hover:text-foreground",
        )
      }
    >
      {link.shortTitle ?? link.title}
    </NavLink>
  )
}

/* Going to a page inside opens it again, even after the person closed it. */
function useDisclosure(holdsPage: boolean, startsOpen: boolean) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(startsOpen || holdsPage)
  const [seen, setSeen] = useState(pathname)
  if (seen !== pathname) {
    setSeen(pathname)
    if (holdsPage) setOpen(true)
  }
  return [open, setOpen] as const
}

function SidebarModule({
  module,
  onNavigate,
}: { module: NavModule } & SidebarProps) {
  const { pathname } = useLocation()
  const holdsPage =
    pathname === module.href ||
    module.sections.some(({ links }) =>
      links.some(({ href }) => href === pathname),
    )
  const [open, setOpen] = useDisclosure(holdsPage, false)
  const id = useId()
  return (
    <>
      <div className="flex items-center gap-0.5">
        <NavLink
          to={module.href}
          end
          onClick={() => {
            setOpen(true)
            onNavigate?.()
          }}
          className={({ isActive }) =>
            cn(
              "flex min-h-8 flex-1 items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
              isActive ? "bg-accent text-accent-foreground" : "hover:bg-soft",
            )
          }
        >
          <KitIcon
            kit={module.kit}
            className="size-4 shrink-0 text-muted-foreground"
          />
          {module.title}
          <Count value={module.count} />
        </NavLink>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          aria-label={`${module.title} sections`}
          onClick={() => setOpen(!open)}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-soft hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <Chevron open={open} />
        </button>
      </div>
      {open && (
        <div
          id={id}
          className="mt-1 mb-4 ml-5 space-y-1 border-l border-rule pl-1.5"
        >
          {module.sections.map((section) => (
            <SidebarSection
              key={section.title}
              section={section}
              startsOpen={module.count <= LONG_MODULE}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </>
  )
}

type SidebarSectionProps = {
  section: NavSection
  startsOpen: boolean
} & SidebarProps

function SidebarSection({
  section,
  startsOpen,
  onNavigate,
}: SidebarSectionProps) {
  const { pathname } = useLocation()
  const holdsPage = section.links.some(({ href }) => href === pathname)
  const [open, setOpen] = useDisclosure(holdsPage, startsOpen)
  const id = useId()
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        className="flex min-h-8 w-full items-center rounded-lg pr-1.5 pl-3 text-left text-[13px] font-medium outline-none hover:bg-soft focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        {section.title}
        <Count value={section.links.length}>
          <Chevron open={open} />
        </Count>
      </button>
      {open && (
        <div id={id} className="mb-2">
          <SidebarLinks links={section.links} onNavigate={onNavigate} />
        </div>
      )}
    </div>
  )
}

function Count({ value, children }: { value: number; children?: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="ml-auto flex items-center gap-5.5 pl-2 text-xs font-normal text-muted-foreground tabular-nums"
    >
      {value}
      {children}
    </span>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <IconChevronRight
      aria-hidden="true"
      className={cn(
        "size-3.5 transition-transform motion-reduce:transition-none",
        open && "rotate-90",
      )}
    />
  )
}
