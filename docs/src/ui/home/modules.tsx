import { IconArrowRight } from "@tabler/icons-react"
import { cn } from "cn"
import { type ComponentType, lazy, Suspense } from "react"
import { Link } from "react-router"

import { kitHref } from "~/content/kit-paths"
import { type KitModule, kitModules } from "~/content/kits"
import { paintingNamed, paintingStyle } from "~/content/scenery"
import type { Kit } from "~/content/types"
import { PageErrorBoundary } from "~/layout/page-error"
import { KitIcon } from "~/ui/kit-icon"
import { Skeleton } from "~/ui/lazy-demo"

type Card = {
  Preview: ComponentType
  painting: string
  text: string
  wide?: boolean
}

const cards: Record<Kit, Card> = {
  general: {
    Preview: lazy(() => import("~/demos/home/general")),
    painting: "calm-sea",
    text: "Buttons, fields, dates, dialogs and toasts. Buttons and dialogs handle async work by themselves, with the pending state built in.",
  },
  app: {
    Preview: lazy(() => import("~/demos/home/app")),
    painting: "white-terraces",
    text: "The shell of your product: an icon rail, a sidebar, the account menu, a settings window and the panels that inspect a request.",
    wide: true,
  },
  "ai-chat": {
    Preview: lazy(() => import("~/demos/home/ai-chat")),
    painting: "twilight",
    text: "Streaming messages, the agent's work step by step, and approvals: nothing goes live before a person says yes. Try the one above.",
    wide: true,
  },
  faces: {
    Preview: lazy(() => import("~/demos/home/faces")),
    painting: "pink-terraces",
    text: "Eight patterns that turn a name into a face, always the same one. It thinks, works and waits along with the agent.",
  },
}

export function HomeModules() {
  return (
    <ul className="grid gap-5 lg:grid-cols-12">
      {kitModules.map((module) => (
        <li
          key={module.kit}
          className={cards[module.kit].wide ? "lg:col-span-7" : "lg:col-span-5"}
        >
          <ModuleCard module={module} card={cards[module.kit]} />
        </li>
      ))}
    </ul>
  )
}

function PreviewError() {
  return (
    <p role="alert" className="px-5 py-16 text-center text-muted-foreground">
      This preview failed to load.
    </p>
  )
}

function ModuleCard({ module, card }: { module: KitModule; card: Card }) {
  const { kit, title, count } = module
  const { Preview, painting, text, wide } = card
  return (
    <article className="flex h-full flex-col rounded-2xl border border-rule p-2">
      <div
        className="painting flex min-h-[23rem] flex-1 items-center justify-center px-4 py-8 sm:px-8"
        style={paintingStyle(paintingNamed(painting))}
      >
        <div
          className={cn(
            "glass glass-sm w-full",
            wide ? "max-w-xl" : "max-w-sm",
          )}
        >
          <div data-demo="" className="glass-face @container">
            <PageErrorBoundary resetKey={kit} fallback={<PreviewError />}>
              <Suspense
                fallback={
                  <Skeleton
                    label={`Loading the ${title} preview`}
                    className="h-60 rounded-none"
                  />
                }
              >
                <Preview />
              </Suspense>
            </PageErrorBoundary>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-start px-4 pt-5 pb-4">
        <h3 className="flex items-center gap-2.5 text-xl font-medium tracking-[-0.02em]">
          <KitIcon kit={kit} className="size-5 text-eyebrow" />
          {title}
        </h3>
        <p className="mt-2 mb-5 max-w-[34rem] text-[15px] leading-relaxed text-pretty text-muted-foreground">
          {text}
        </p>
        <Link
          to={kitHref(kit)}
          className="group inline-flex items-center gap-1.5 rounded-md text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          See the {count} components
          <span className="sr-only">of {title}</span>
          <IconArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </Link>
      </div>
    </article>
  )
}
