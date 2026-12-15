import { useSyncExternalStore } from "react"

import { writeStored } from "./storage"

type Theme = "light" | "dark"

const KEY = "space-ui-docs-theme"

function read(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  })
  return () => observer.disconnect()
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "light")
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  writeStored(KEY, theme)
}
