import { Link } from "react-router"

import { kitHref } from "~/content/kit-paths"
import { componentCount, type KitModule, kitModules } from "~/content/kits"
import { KitIcon } from "./kit-icon"

/* The map of the kit: SPACE UI, its modules and the types of component in each one. */
export function KitTree() {
  return (
    <div className="@container">
      <p className="flex w-fit items-center gap-3 rounded-xl border border-rule bg-soft px-4 py-3 @3xl:mx-auto">
        <img src="/icon.svg" alt="" className="size-6" />
        <span className="font-medium tracking-[-0.01em]">SPACE UI</span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {componentCount} components
        </span>
      </p>
      <ul className="kit-tree">
        {kitModules.map((module) => (
          <li key={module.kit}>
            <ModuleCard module={module} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function ModuleCard({ module }: { module: KitModule }) {
  const { kit, title, summary, count, sections } = module
  const href = kitHref(kit)
  return (
    <div className="flex h-full flex-col rounded-xl border border-rule bg-background">
      <Link
        to={href}
        className="group flex flex-1 flex-col rounded-t-xl px-4 pt-4 pb-3.5 transition-colors outline-none hover:bg-soft focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span className="flex items-center gap-2.5">
          <KitIcon kit={kit} className="size-5 shrink-0 text-eyebrow" />
          <span className="font-medium">{title}</span>
          <span className="ml-auto text-sm text-muted-foreground tabular-nums">
            {count}
          </span>
        </span>
        <span className="mt-2 text-[13px] leading-relaxed text-pretty text-muted-foreground">
          {summary}
        </span>
      </Link>
      <ul className="grid grid-cols-2 border-t border-rule p-1.5 @3xl:min-h-[17.375rem] @3xl:grid-cols-1 @3xl:content-start">
        {sections.map((section) => (
          <li key={section.id}>
            <Link
              to={`${href}#${section.id}`}
              className="flex min-h-8 items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] transition-colors outline-none hover:bg-soft focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {section.title}
              <span className="text-xs text-muted-foreground tabular-nums">
                {section.entries.length}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
