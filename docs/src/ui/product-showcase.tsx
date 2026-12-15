import { cn } from "cn"

import { type Painting, paintingStyle } from "~/content/scenery"
import type { DemoLoader } from "~/content/types"
import { LazyDemo, Skeleton } from "./lazy-demo"
import { GlassWindow } from "./showcase"

type ProductShowcaseProps = {
  title: string
  caption: string
  painting: Painting
  load: DemoLoader
  className?: string
}

/* A tela composta ocupa a largura toda da moldura e tem altura fixa: o esqueleto guarda o mesmo lugar enquanto o demo carrega. */
export function ProductShowcase({
  title,
  caption,
  painting,
  load,
  className,
}: ProductShowcaseProps) {
  return (
    <figure
      className={cn("painting px-2.5 pt-6 pb-5 sm:px-8 sm:pt-10", className)}
      style={paintingStyle(painting)}
    >
      <GlassWindow title={title}>
        <div data-demo="" className="h-[600px] overflow-hidden">
          <LazyDemo
            load={load}
            fallback={
              <Skeleton
                label="Loading the demo"
                className="size-full rounded-none"
              />
            }
          >
            {({ Component }) => <Component />}
          </LazyDemo>
        </div>
      </GlassWindow>
      <figcaption className="mt-4 px-2 text-center text-sm text-pretty text-white/90">
        {caption}
      </figcaption>
    </figure>
  )
}
