import { useEffect } from "react"

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · SPACE UI` : "SPACE UI"
  }, [title])
}
