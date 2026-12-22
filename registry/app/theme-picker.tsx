"use client"

import { Radio } from "@ui-sdk/react/radio"
import { cn } from "cn"
import type * as React from "react"

import { RadioGroup } from "@/components/ui/radio-group"
import { partClass } from "@/lib/part-class"

type Theme = "light" | "dark" | "system"

const themes: readonly Theme[] = ["light", "dark", "system"]

const defaultLabels: Record<Theme, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
}

/* `data-theme` repaints the tokens, so each preview keeps its colors whatever the page's theme is. */
function Scene({
  theme,
  className,
}: {
  theme: "light" | "dark"
  className?: string
}) {
  return (
    <span
      data-theme={theme}
      className={cn("absolute inset-0 block bg-background", className)}
    >
      <span className="absolute inset-y-0 left-0 w-[14%] bg-rail" />
      <span className="absolute top-[20%] left-[24%] h-[8%] w-[34%] rounded-full bg-input" />
      <span className="absolute inset-x-[10%] top-[40%] bottom-[16%] left-[24%] rounded-[5px] border" />
      <span className="absolute top-[54%] left-[30%] h-[11%] w-[22%] rounded-full bg-primary" />
    </span>
  )
}

type ThemePickerProps = Omit<
  React.ComponentProps<typeof RadioGroup<Theme>>,
  "children"
> & {
  /** The name of each option, for an app in another language. */
  labels?: Record<Theme, string>
}

function ThemePicker({
  labels = defaultLabels,
  className,
  ...props
}: ThemePickerProps) {
  return (
    <RadioGroup<Theme>
      className={partClass(
        "w-full grid-cols-[repeat(3,minmax(0,1fr))]",
        className,
      )}
      {...props}
    >
      {themes.map((theme) => (
        <Radio
          key={theme}
          value={theme}
          className="group/theme flex min-w-0 cursor-pointer flex-col gap-2 text-center text-[13px] leading-5 outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50"
        >
          <span
            aria-hidden="true"
            className="relative block aspect-8/5 w-full overflow-hidden rounded-lg border border-input outline-offset-2 outline-ring group-focus-visible/theme:outline-3 group-data-checked/theme:border-primary group-data-checked/theme:ring-1 group-data-checked/theme:ring-primary"
          >
            <Scene theme={theme === "dark" ? "dark" : "light"} />
            {theme === "system" && (
              <Scene theme="dark" className="[clip-path:inset(0_0_0_50%)]" />
            )}
          </span>
          {labels[theme]}
        </Radio>
      ))}
    </RadioGroup>
  )
}

export type { Theme, ThemePickerProps }
export { ThemePicker }
