import { useSyncExternalStore } from "react"

import { writeStored } from "./storage"

export type Theme = "light" | "dark"

const KEY = "space-ui-docs-theme"

function read(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark"
}

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  })
  return () => observer.disconnect()
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark")
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  writeStored(KEY, theme)
}
