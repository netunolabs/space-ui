import { IconInfoCircle } from "@tabler/icons-react"
import type { ReactNode } from "react"

export function Callout({
  title,
  children,
}: {
  title?: string
  children: ReactNode
}) {
  return (
    <aside className="flex gap-3 rounded-xl border border-rule bg-soft px-4 py-3.5 text-sm leading-relaxed">
      <IconInfoCircle
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-eyebrow"
      />
      <div className="min-w-0">
        {title && <p className="font-medium">{title}</p>}
        <div className="text-muted-foreground [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-foreground">
          {children}
        </div>
      </div>
    </aside>
  )
}
