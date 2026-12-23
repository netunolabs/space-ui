import { cn } from "cn"
import type { ReactNode } from "react"
import { NavLink } from "react-router"

import { BrandLink, GithubButton } from "./brand"
import { ThemeToggle } from "./theme-toggle"

const links = [
  { title: "Components", href: "/components" },
  { title: "Docs", href: "/introduction" },
  { title: "Demos", href: "/demo" },
]

type SiteHeaderProps = {
  className?: string
  wide?: boolean
  center?: ReactNode
}

export function SiteHeader({ className, wide, center }: SiteHeaderProps) {
  return (
    <header
      className={cn(
        "h-(--docs-navbar) shrink-0 border-b border-rule bg-background",
        className,
      )}
    >
      <div
        className={cn(
          "relative flex h-full items-center gap-1 px-4 sm:px-6",
          !wide && "site-column",
        )}
      >
        <BrandLink />
        <div className="flex-1" />
        {center && (
          <div className="absolute left-1/2 -translate-x-1/2">{center}</div>
        )}
        <nav
          aria-label="Site"
          className={cn(
            "mr-2 hidden items-center",
            center ? "lg:flex" : "sm:flex",
          )}
        >
          {links.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring aria-[current=page]:text-foreground"
            >
              {link.title}
            </NavLink>
          ))}
        </nav>
        <GithubButton />
        <ThemeToggle />
      </div>
    </header>
  )
}
