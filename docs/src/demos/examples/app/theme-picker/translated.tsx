import { ThemePicker } from "@/components/ui/app/theme-picker"

export default function ThemePickerTranslated() {
  return (
    <ThemePicker
      aria-label="Tema"
      className="max-w-md"
      defaultValue="light"
      labels={{ light: "Claro", dark: "Escuro", system: "Sistema" }}
    />
  )
}
