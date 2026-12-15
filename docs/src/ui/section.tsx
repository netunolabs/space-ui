import type { ReactNode } from "react"

type SectionProps = {
  id: string
  title: string
  lead?: ReactNode
  children?: ReactNode
}

export function Section({ id, title, lead, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="mt-14 first:mt-0">
      <h2
        id={id}
        data-title={title}
        className="group text-[1.375rem] leading-snug font-medium tracking-[-0.02em]"
      >
        <a href={`#${id}`} className="outline-none focus-visible:underline">
          {title}
          <span
            aria-hidden="true"
            className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
          >
            #
          </span>
        </a>
      </h2>
      {lead && <p className="mt-2 text-muted-foreground">{lead}</p>}
      {children && <div className="doc-prose mt-5">{children}</div>}
    </section>
  )
}
