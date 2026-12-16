import { cn } from "cn"
import { NavLink } from "react-router"

import { BrandLink, GithubButton } from "./brand"
import { ThemeToggle } from "./theme-toggle"

const links = [
  { title: "Components", href: "/components" },
  { title: "Docs", href: "/introduction" },
  { title: "Demo", href: "/demo" },
]

type SiteHeaderProps = { className?: string; wide?: boolean }

export function SiteHeader({ className, wide }: SiteHeaderProps) {
  return (
    <header
      className={cn(
        "h-(--docs-navbar) shrink-0 border-b border-rule bg-background",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-full items-center gap-1 px-4 sm:px-6",
          !wide && "site-column",
        )}
      >
        <BrandLink />
        <div className="flex-1" />
        <nav aria-label="Site" className="mr-2 hidden items-center sm:flex">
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
