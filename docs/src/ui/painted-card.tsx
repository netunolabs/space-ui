import { IconArrowRight } from "@tabler/icons-react"
import { Link } from "react-router"

import { type Painting, paintingStyle } from "~/content/scenery"

type PaintedCardProps = {
  number: string
  title: string
  description: string
  href: string
  painting: Painting
}

export function PaintedCard({
  number,
  title,
  description,
  href,
  painting,
}: PaintedCardProps) {
  return (
    <Link to={href} className="group flex h-full flex-col outline-none">
      <div
        className="painting painting-step flex aspect-[4/3] flex-col justify-between p-4.5 pb-5 text-white ring-ring group-focus-visible:ring-[3px]"
        style={paintingStyle(painting)}
      >
        <span className="font-mono text-xs font-medium text-white/80 tabular-nums">
          {number}
        </span>
        <span className="max-w-[13ch] text-[clamp(1.25rem,10cqi,1.75rem)] leading-tight font-medium tracking-[-0.02em] text-balance">
          {title}
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
        <span className="eyebrow mt-auto inline-flex items-center gap-1.5 pt-4 group-hover:text-eyebrow">
          Explore <IconArrowRight aria-hidden="true" className="size-3.5" />
        </span>
      </div>
    </Link>
  )
}
