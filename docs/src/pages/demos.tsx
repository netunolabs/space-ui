import { useSearchParams } from "react-router"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
import { kitModules } from "~/content/kits"
import { liveDemos } from "~/content/live-demos"
import type { Kit } from "~/content/types"
import { usePageTitle } from "~/layout/page-title"
import { SiteFooter } from "~/layout/site-footer"
import { SiteHeader } from "~/layout/site-header"
import { DemoTile } from "~/ui/demo-tile"

type Filter = Kit | "all"

const PARAM = "module"

function useFilter(): [Filter, (next: Filter) => void] {
  const [params, setParams] = useSearchParams()
  const asked = params.get(PARAM)
  const filter = kitModules.find(({ kit }) => kit === asked)?.kit ?? "all"
  const setFilter = (next: Filter) =>
    setParams(next === "all" ? {} : { [PARAM]: next }, { replace: true })
  return [filter, setFilter]
}

export function DemosPage() {
  usePageTitle("Demos")
  const [filter, setFilter] = useFilter()
  const shown = liveDemos.filter(
    ({ kit }) => filter === "all" || kit === filter,
  )
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader className="sticky top-0 z-30" />
      <main className="site-column w-full flex-1 px-5 pt-10 pb-20 sm:px-6 lg:pt-14">
        <header className="relative isolate">
          <div aria-hidden="true" className="hero-dots hidden md:block" />
          <p className="eyebrow mb-4 text-eyebrow">Demos</p>
          <h1 className="text-[2.25rem] leading-[1.1] font-medium tracking-[-0.035em] text-balance sm:text-[3rem]">
            Real screens, made only of the kit
          </h1>
          <p className="mt-4 max-w-[38rem] text-lg leading-relaxed text-pretty text-muted-foreground">
            Pick a screen and try it for yourself. Each demo opens in its own
            tab, at full size.
          </p>
        </header>
        <div className="-mx-5 mt-9 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
          <SegmentedControl<Filter>
            aria-label="Module"
            value={filter}
            onValueChange={(next) => next && setFilter(next)}
          >
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            {kitModules.map(({ kit, title }) => (
              <SegmentedControlItem key={kit} value={kit}>
                {title}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <ul className="mt-6 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((demo) => (
            <li key={demo.slug}>
              <DemoTile demo={demo} />
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  )
}
