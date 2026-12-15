import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react"
import { Link, useLocation } from "react-router"

import { neighbors } from "~/content/nav"

export function Pager() {
  const { pathname } = useLocation()
  const { previous, next } = neighbors(pathname)
  if (!previous && !next) return null
  return (
    <nav
      aria-label="Pages"
      className="mt-20 grid gap-3 border-t border-rule pt-8 sm:grid-cols-2"
    >
      {previous ? (
        <Link
          to={previous.href}
          className="group rounded-xl border border-rule px-4 py-3.5 transition-colors hover:bg-soft"
        >
          <span className="eyebrow flex items-center gap-1.5 text-muted-foreground">
            <IconArrowLeft aria-hidden="true" className="size-3.5" /> Previous
          </span>
          <span className="mt-1 block font-medium">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link
          to={next.href}
          className="group rounded-xl border border-rule px-4 py-3.5 text-right transition-colors hover:bg-soft"
        >
          <span className="eyebrow flex items-center justify-end gap-1.5 text-muted-foreground">
            Next <IconArrowRight aria-hidden="true" className="size-3.5" />
          </span>
          <span className="mt-1 block font-medium">{next.title}</span>
        </Link>
      )}
    </nav>
  )
}
