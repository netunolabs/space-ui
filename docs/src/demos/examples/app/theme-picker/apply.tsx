import { useState } from "react"

import { type Theme, ThemePicker } from "@/components/ui/app/theme-picker"

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem("theme", theme)
}

export default function ThemePickerApply() {
  const [theme, setTheme] = useState<Theme | null>(null)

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
