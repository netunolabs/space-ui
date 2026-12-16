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

// Routes are lowercase, with single slashes and none at the end; `//x` would become an external URL and Navigate would throw.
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
