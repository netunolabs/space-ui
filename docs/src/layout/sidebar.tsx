import { IconChevronRight } from "@tabler/icons-react"
import { cn } from "cn"
import { useEffect, useId, useRef, useState } from "react"
import { NavLink, useLocation } from "react-router"

import { type NavLink as Link, type NavSubgroup, nav } from "~/content/nav"

type SidebarProps = { onNavigate?: () => void }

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
      {nav.map((group) => (
        <div key={group.title} className="mb-8 last:mb-0">
          <p className="eyebrow mb-2 px-3 text-muted-foreground">
            {group.title}
          </p>
          <ul className="space-y-px">
            {group.links?.map((link) => (
              <li key={link.href}>
                <SidebarLink link={link} onNavigate={onNavigate} />
              </li>
            ))}
            {group.subgroups?.map((subgroup) => (
              <li key={subgroup.href}>
                <Subgroup subgroup={subgroup} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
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

function Subgroup({
  subgroup,
  onNavigate,
}: { subgroup: NavSubgroup } & SidebarProps) {
  const [open, setOpen] = useState(true)
  const id = useId()
  return (
    <div className="mt-1">
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? "Collapse" : "Expand"} ${subgroup.title}`}
          onClick={() => setOpen(!open)}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-soft hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <IconChevronRight
            aria-hidden="true"
            className={cn("size-3.5 transition-transform", open && "rotate-90")}
          />
        </button>
        <NavLink
          to={subgroup.href}
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex min-h-8 flex-1 items-center rounded-lg px-2 py-1.5 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
              isActive ? "bg-accent text-accent-foreground" : "hover:bg-soft",
            )
          }
        >
          {subgroup.title}
        </NavLink>
      </div>
      {open && (
        <div id={id} className="mt-0.5 ml-[13px] border-l border-rule pl-1">
          {subgroup.sections.map((section) => (
            <div
              key={section.title ?? subgroup.title}
              className="mb-2 last:mb-0"
            >
              {section.title && (
                <p className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground/80">
                  {section.title}
                </p>
              )}
              <ul className="space-y-px">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <SidebarLink link={link} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
