import { IconAlertTriangle } from "@tabler/icons-react"
import { cn } from "cn"
import { Component, type ReactNode, Suspense, use } from "react"

import { loadOnce } from "~/content/demo-files"
import type { Demo, DemoLoader } from "~/content/types"

type LazyDemoProps = {
  load: DemoLoader
  fallback: ReactNode
  children: (demo: Demo) => ReactNode
}

function Loaded({ load, children }: Omit<LazyDemoProps, "fallback">) {
  return children(use(loadOnce(load)))
}

function DemoError({ error }: { error: Error }) {
  return (
    <div
      data-slot="demo-error"
      className="flex gap-3 rounded-xl border border-rule bg-soft px-4 py-3.5 text-left text-sm leading-relaxed"
    >
      <IconAlertTriangle
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-status-danger"
      />
      <div className="min-w-0">
        <p className="font-medium">This demo failed to render</p>
        <p className="text-muted-foreground">
          The rest of the page still works. {error.message}
        </p>
      </div>
    </div>
  )
}

type BoundaryProps = { load: DemoLoader; children: ReactNode }

/* Um demo quebrado vira um aviso no lugar dele; trocar de demo (outro `load`) tenta de novo. */
class DemoBoundary extends Component<BoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidUpdate(previous: BoundaryProps) {
    if (previous.load !== this.props.load && this.state.error)
      this.setState({ error: null })
  }

  render() {
    if (this.state.error) return <DemoError error={this.state.error} />
    return this.props.children
  }
}

export function LazyDemo({ load, fallback, children }: LazyDemoProps) {
  return (
    <DemoBoundary load={load}>
      <Suspense fallback={fallback}>
        <Loaded load={load}>{children}</Loaded>
      </Suspense>
    </DemoBoundary>
  )
}

export function Skeleton({
  label,
  className,
}: {
  label: string
  className?: string
}) {
  return (
    <div
      aria-busy="true"
      className={cn(
        "animate-pulse rounded-lg bg-soft motion-reduce:animate-none",
        className,
      )}
    >
      <span className="sr-only">{label}</span>
    </div>
  )
}
