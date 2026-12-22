import { useState } from "react"

import { type Theme, ThemePicker } from "@/components/ui/app/theme-picker"

function currentTheme(): Theme {
  const { theme } = document.documentElement.dataset
  return theme === "light" || theme === "dark" ? theme : "system"
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem("theme", theme)
  } catch {
    // Storage is blocked: the choice lasts until the page reloads.
  }
}

export default function ThemePickerApply() {
  const [theme, setTheme] = useState(currentTheme)

  return (
    <ThemePicker
      aria-label="Theme"
      className="max-w-md"
      value={theme}
      onValueChange={(next) => {
        if (!next) return
        setTheme(next)
        applyTheme(next)
      }}
    />
  )
}
