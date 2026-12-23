import {
  IconArrowLeft,
  IconCheck,
  IconChevronDown,
  IconComponents,
} from "@tabler/icons-react"
import { cn } from "cn"
import { lazy, Suspense } from "react"
import { Link, Navigate, useNavigate, useParams } from "react-router"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"
import { kitHref } from "~/content/kit-paths"
import {
  demoHref,
  demoNamed,
  type LiveDemo,
  liveDemos,
} from "~/content/live-demos"
import { PageErrorBoundary } from "~/layout/page-error"
import { usePageTitle } from "~/layout/page-title"
import { ThemeToggle } from "~/layout/theme-toggle"
import { KitIcon } from "~/ui/kit-icon"
import { LazyDemo, Skeleton } from "~/ui/lazy-demo"

const Studio = lazy(() =>
  import("~/demos/studio/studio").then((module) => ({
    default: module.Studio,
  })),
)

/* The showcase opens each demo in its own tab: one slim bar, and the rest of the window is the product. */
export function DemoPage() {
  const demo = demoNamed(useParams().slug)
  usePageTitle(demo ? `${demo.title} demo` : "Demos")
  if (!demo) return <Navigate replace to="/demo" />
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-rule px-3 sm:px-4">
        <Link
          to="/demo"
          aria-label="All demos"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <IconArrowLeft aria-hidden="true" />
        </Link>
        <h1 className="shrink-0 text-sm font-medium">{demo.title}</h1>
        <p className="hidden min-w-0 truncate text-sm text-muted-foreground md:block">
          {demo.hint}
        </p>
        <div className="flex-1" />
        <Link
          to={kitHref(demo.kit)}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "max-sm:hidden",
          )}
        >
          <IconComponents aria-hidden="true" />
          Components
        </Link>
        <DemoMenu current={demo} />
        <ThemeToggle />
      </header>
      <main className="min-h-0 flex-1">
        <PageErrorBoundary resetKey={demo.slug}>
          <DemoStage key={demo.slug} demo={demo} />
        </PageErrorBoundary>
      </main>
    </div>
  )
}

function DemoMenu({ current }: { current: LiveDemo }) {
  const navigate = useNavigate()
  return (
    <Menu onAction={(href) => navigate(href)}>
      <MenuTrigger render={<Button variant="outline" size="sm" />}>
        More demos
        <IconChevronDown aria-hidden="true" />
      </MenuTrigger>
      <MenuContent align="end" className="w-60">
        {liveDemos.map((demo) => (
          <MenuItem key={demo.slug} value={demoHref(demo)}>
            <MenuItemIcon>
              <KitIcon kit={demo.kit} />
            </MenuItemIcon>
            <span className="flex-1">{demo.title}</span>
            {demo === current && (
              <IconCheck aria-label="Open now" className="size-4" />
            )}
          </MenuItem>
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
