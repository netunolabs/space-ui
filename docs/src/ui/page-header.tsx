import type { ReactNode } from "react"
import { Link } from "react-router"

import { usePageTitle } from "~/layout/page-title"

export type Crumb = { label: string; href?: string }

type PageHeaderProps = {
  trail?: Crumb[]
  title: string
  description?: ReactNode
  children?: ReactNode
}

export function PageHeader({
  trail,
  title,
  description,
  children,
}: PageHeaderProps) {
  usePageTitle(title)
  return (
    <header className="mb-10">
      {trail && trail.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="eyebrow mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-eyebrow"
        >
          {trail.map((crumb, index) => (
            <span key={crumb.label} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-muted-foreground">
                  /
                </span>
              )}
              {crumb.href ? (
                <Link to={crumb.href} className="hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span>{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <h1 className="text-[2rem] leading-[1.15] font-medium tracking-[-0.03em] text-balance sm:text-[2.5rem]">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </header>
  )
}
