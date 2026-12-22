import { ThemePicker } from "@/components/ui/app/theme-picker"

export default function ThemePickerDemo() {
  return (
    <ThemePicker
      aria-label="Theme"
      defaultValue="system"
      className="max-w-md rounded-xl bg-background p-4"
    />
  )
}
