import { type ReactNode, useEffect } from "react"

import { Pager } from "~/ui/pager"
import { hashId } from "./hash"
import { Toc } from "./toc"

// A page that loads its guide mounts after the navigation: the `#` in the address only finds the heading now.
function useScrollToHash() {
  useEffect(() => {
    const { hash } = window.location
    if (hash) document.getElementById(hashId(hash))?.scrollIntoView()
  }, [])
}

export function DocPage({ children }: { children: ReactNode }) {
  useScrollToHash()
  return (
    <div className="flex gap-12">
      <article
        data-doc-article
        className="mx-auto w-full max-w-[720px] min-w-0"
      >
        {children}
        <Pager />
      </article>
      <aside className="sticky top-[calc(var(--docs-navbar)+2.5rem)] hidden max-h-[calc(100dvh-var(--docs-navbar)-5rem)] w-52 shrink-0 self-start overflow-y-auto xl:block">
        <Toc />
      </aside>
    </div>
  )
}
