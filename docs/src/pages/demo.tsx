import { IconCheck, IconChevronDown } from "@tabler/icons-react"
import { Fragment, lazy, Suspense } from "react"
import { Navigate, useNavigate, useParams } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  demoNamed,
  firstDemo,
  type LiveDemo,
  liveDemos,
} from "~/content/live-demos"
import { PageErrorBoundary } from "~/layout/page-error"
import { usePageTitle } from "~/layout/page-title"
import { SiteHeader } from "~/layout/site-header"
import { LazyDemo, Skeleton } from "~/ui/lazy-demo"

const Studio = lazy(() =>
  import("~/demos/studio/studio").then((module) => ({
    default: module.Studio,
  })),
)

export function DemoPage() {
  const { slug } = useParams()
  const demo = slug ? demoNamed(slug) : firstDemo
  usePageTitle(demo ? `${demo.title} demo` : "Demo")
  if (!demo) return <Navigate replace to="/demo" />
  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader wide />
      <main className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-rule px-4 sm:px-6">
          <h1 className="text-sm font-medium">{demo.title}</h1>
          <p className="hidden min-w-0 truncate text-sm text-muted-foreground sm:block">
            {demo.hint}
          </p>
          <div className="flex-1" />
          <DemoMenu current={demo} />
        </div>
        <div className="min-h-0 flex-1">
          <PageErrorBoundary resetKey={demo.slug}>
            <DemoStage key={demo.slug} demo={demo} />
          </PageErrorBoundary>
        </div>
      </main>
    </div>
  )
}

function DemoMenu({ current }: { current: LiveDemo }) {
  const navigate = useNavigate()
  return (
    <Menu
      onAction={(slug) =>
        navigate(slug === firstDemo.slug ? "/demo" : `/demo/${slug}`)
      }
    >
      <MenuTrigger render={<Button variant="outline" size="sm" />}>
        More demos
        <IconChevronDown aria-hidden="true" />
      </MenuTrigger>
      <MenuContent align="end" className="w-72">
        {liveDemos.map((group, index) => (
          <Fragment key={group.title}>
            {index > 0 && <MenuSeparator />}
            <MenuGroup>
              <MenuGroupLabel>{group.title}</MenuGroupLabel>
              {group.demos.map((demo) => (
                <MenuItem key={demo.slug} value={demo.slug}>
                  <span className="grid min-w-0 flex-1">
                    <span>{demo.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {demo.hint}
                    </span>
                  </span>
                  {demo === current && (
                    <IconCheck aria-label="Open now" className="size-4" />
                  )}
                </MenuItem>
              ))}
            </MenuGroup>
          </Fragment>
        ))}
      </MenuContent>
    </Menu>
  )
}

function DemoStage({ demo }: { demo: LiveDemo }) {
  const loading = (
    <Skeleton label="Loading the demo" className="size-full rounded-none" />
  )
  if ("agent" in demo)
    return (
      <Suspense fallback={loading}>
        <Studio agentId={demo.agent} />
      </Suspense>
    )
  return (
    <div data-demo="" className="size-full">
      <LazyDemo load={demo.load} fallback={loading}>
        {({ Component }) => <Component />}
      </LazyDemo>
    </div>
  )
}
