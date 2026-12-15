import { IconArrowRight } from "@tabler/icons-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

export type LatticeItem = {
  href: string
  title: string
  description: string
  icon?: ReactNode
  meta?: ReactNode
}

export function Lattice({ items }: { items: LatticeItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.href} className="bg-background">
          <Link
            to={item.href}
            className="group flex h-full flex-col px-6 py-7 outline-none transition-colors hover:bg-soft focus-visible:bg-soft focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"
          >
            {item.icon && (
              <span className="mb-6 text-muted-foreground [&_svg]:size-6 [&_svg]:stroke-[1.5]">
                {item.icon}
              </span>
            )}
            <span className="flex items-center justify-between gap-3">
              <span className="text-[17px] leading-snug tracking-[-0.01em]">
                {item.title}
              </span>
              {item.meta}
            </span>
            <span className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
              {item.description}
            </span>
            <span className="eyebrow mt-auto inline-flex items-center gap-1.5 pt-6 group-hover:text-eyebrow">
              Explore <IconArrowRight aria-hidden="true" className="size-3.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
