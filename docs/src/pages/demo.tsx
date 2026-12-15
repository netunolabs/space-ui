import { lazy, Suspense } from "react"
import { usePageTitle } from "~/layout/page-title"
import { SiteHeader } from "~/layout/site-header"
import { Skeleton } from "~/ui/lazy-demo"

const Studio = lazy(() =>
  import("~/demos/studio/studio").then((module) => ({
    default: module.Studio,
  })),
)

export function DemoPage() {
  usePageTitle("Demo")
  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader />
      <main aria-label="Demo" className="min-h-0 flex-1">
        <div className="site-column h-full border-rule xl:border-x">
          <Suspense
            fallback={
              <Skeleton
                label="Loading the demo"
                className="size-full rounded-none"
              />
            }
          >
            <Studio />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
