import { IconArrowUpRight } from "@tabler/icons-react"

import { kitModules } from "~/content/kits"
import { demoHref, type LiveDemo } from "~/content/live-demos"
import { paintingNamed, paintingStyle } from "~/content/scenery"
import { useTheme } from "~/layout/theme"
import { KitIcon } from "./kit-icon"

export function DemoTile({ demo }: { demo: LiveDemo }) {
  const theme = useTheme()
  const module = kitModules.find(({ kit }) => kit === demo.kit)
  return (
    <a
      href={demoHref(demo)}
      target="_blank"
      rel="noopener"
      className="group block rounded-xl outline-none"
    >
      <div
        className="painting aspect-[4/3] pt-8 pl-8 ring-ring group-focus-visible:ring-[3px]"
        style={paintingStyle(paintingNamed(demo.painting))}
      >
        <div className="glass glass-sm size-[calc(100%+3rem)] transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-translate-y-1.5 motion-reduce:transform-none">
          <div className="glass-face size-full">
            <img
              src={`/demos/${demo.slug}-${theme}.webp`}
              alt=""
              width={1118}
              height={839}
              loading="lazy"
              className="block size-full object-cover object-top-left"
            />
          </div>
        </div>
      </div>
      <h3 className="mt-4 flex items-center gap-1.5 text-[17px] leading-snug font-medium tracking-[-0.01em]">
        {demo.title}
        <IconArrowUpRight
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
        />
        <span className="sr-only">(opens in a new tab)</span>
      </h3>
      <p className="mt-1 text-[15px] leading-relaxed text-pretty text-muted-foreground">
        {demo.hint}
      </p>
      <p className="mt-2.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <KitIcon kit={demo.kit} className="size-4" />
        {module?.title}
      </p>
    </a>
  )
}
