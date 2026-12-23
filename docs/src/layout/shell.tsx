import { useState } from "react"
import { Outlet, useLocation } from "react-router"

import { MobileNav } from "./mobile-nav"
import { Navbar } from "./navbar"
import { PageErrorBoundary } from "./page-error"
import { Sidebar } from "./sidebar"

export function Shell() {
  const { pathname } = useLocation()
  const [menuAt, setMenuAt] = useState<string>()
  // The menu keeps the route it opened on and forgets it on leaving: going back or picking a search result closes it, and it stays closed.
  if (menuAt !== undefined && menuAt !== pathname) setMenuAt(undefined)

  return (
    <div className="min-h-dvh">
      <Navbar onMenu={() => setMenuAt(pathname)} />
      <div className="mx-auto flex max-w-[1440px]">
        <aside
          data-sidebar-scroll
          className="sticky top-(--docs-navbar) hidden h-[calc(100dvh-var(--docs-navbar))] w-58 shrink-0 overflow-y-auto border-r border-rule [scrollbar-gutter:stable] lg:block"
        >
          <Sidebar />
        </aside>
        <main className="min-w-0 flex-1 px-5 pt-10 pb-24 sm:px-10 lg:pt-14">
          <PageErrorBoundary resetKey={pathname}>
            <Outlet />
          </PageErrorBoundary>
        </main>
      </div>
      <MobileNav
        open={menuAt === pathname}
        onOpenChange={(open) => setMenuAt(open ? pathname : undefined)}
      />
    </div>
  )
}
