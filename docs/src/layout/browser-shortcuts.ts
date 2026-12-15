import { useEffect } from "react"

function isAddressBarKeys(event: KeyboardEvent): boolean {
  const mod = event.metaKey || event.ctrlKey
  return (
    mod && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "l"
  )
}

// Os demos registram ⌘/Ctrl+L no document; com o foco fora de um `[data-demo]`, a tecla segue para a barra de endereço.
export function useBrowserShortcuts() {
  useEffect(() => {
    const keep = (event: KeyboardEvent) => {
      if (!isAddressBarKeys(event)) return
      if (
        event.target instanceof Element &&
        event.target.closest("[data-demo]")
      )
        return
      event.stopPropagation()
    }
    window.addEventListener("keydown", keep, { capture: true })
    return () => window.removeEventListener("keydown", keep, { capture: true })
  }, [])
}
