import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router"

import { useBrowserShortcuts } from "./browser-shortcuts"
import { hashId } from "./hash"
import { MobileNav } from "./mobile-nav"
import { Navbar } from "./navbar"
import { PageErrorBoundary } from "./page-error"
import { Sidebar } from "./sidebar"

function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash ? document.getElementById(hashId(hash)) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
}

// As rotas são minúsculas, com uma barra só e sem barra no fim; `//x` viraria URL externa e o Navigate lançaria.
function canonical(pathname: string): string {
  const path = pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "")
  return (path || "/").toLowerCase()
}

export function Shell() {
  const { pathname, search, hash } = useLocation()
  const [menuAt, setMenuAt] = useState<string>()
  // O menu guarda a rota em que abriu e esquece ao sair dela: voltar ou escolher na busca o fecha, e ele não reabre sozinho.
  if (menuAt !== undefined && menuAt !== pathname) setMenuAt(undefined)
  useScrollOnNavigate()
  useBrowserShortcuts()

  const path = canonical(pathname)
  if (path !== pathname) {
    return <Navigate replace to={{ pathname: path, search, hash }} />
  }

  return (
    <div className="min-h-dvh">
      <Navbar onMenu={() => setMenuAt(pathname)} />
      <div className="mx-auto flex max-w-[1440px]">
        <aside
          data-sidebar-scroll
          className="sticky top-(--docs-navbar) hidden h-[calc(100dvh-var(--docs-navbar))] w-72 shrink-0 overflow-y-auto border-r border-rule [scrollbar-gutter:stable] lg:block"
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
