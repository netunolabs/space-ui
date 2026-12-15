import { useEffect } from "react"

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · space-ui` : "space-ui"
  }, [title])
}
