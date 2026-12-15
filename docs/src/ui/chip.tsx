import { cn } from "cn"
import type { ReactNode } from "react"

type Tone = "neutral" | "accent" | "pending"

const tones: Record<Tone, string> = {
  neutral: "border-rule bg-soft text-muted-foreground",
  accent: "border-transparent bg-accent text-accent-foreground",
  pending: "border-dashed border-input text-muted-foreground",
}

export function Chip({
  tone = "neutral",
  children,
}: {
  tone?: Tone
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  )
}
