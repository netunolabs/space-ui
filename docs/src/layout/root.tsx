import { useEffect } from "react"
import { Navigate, Outlet, useLocation } from "react-router"

import { useBrowserShortcuts } from "./browser-shortcuts"
import { hashId } from "./hash"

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

export function Root() {
  const { pathname, search, hash } = useLocation()
  useScrollOnNavigate()
  useBrowserShortcuts()
  const path = canonical(pathname)
  if (path !== pathname) {
    return <Navigate replace to={{ pathname: path, search, hash }} />
  }
  return <Outlet />
}
