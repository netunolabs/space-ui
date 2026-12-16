import { IconCornerDownLeft, IconSearch } from "@tabler/icons-react"
import { cn } from "cn"
import { type KeyboardEvent, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"

import { type PageLink, pages } from "~/content/nav"

function rank(page: PageLink, words: string[]): number {
  const title = page.title.toLowerCase()
  const haystack = `${title} ${page.trail.join(" ").toLowerCase()}`
  if (!words.every((word) => haystack.includes(word))) return -1
  const first = words[0] ?? ""
  if (title.startsWith(first)) return 2
  return title.includes(first) ? 1 : 0
}

function search(query: string): PageLink[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return pages
  return pages
    .map((page) => ({ page, score: rank(page, words) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.page)
}

type SearchOptionProps = {
  page: PageLink
  index: number
  active: boolean
  onHover: () => void
  onPick: () => void
}

function SearchOption({
  page,
  index,
  active,
  onHover,
  onPick,
}: SearchOptionProps) {
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard stays in the field (aria-activedescendant combobox); mousedown doesn't take its focus.
    <div
      id={`search-option-${index}`}
      role="option"
      tabIndex={-1}
      aria-selected={active}
      onPointerMove={onHover}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPick}
      className={cn(
        "flex cursor-default items-center gap-3 rounded-lg px-3 py-2",
        active && "bg-accent text-accent-foreground",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{page.title}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {page.trail.join(" / ")}
        </span>
      </span>
      {active && (
        <IconCornerDownLeft
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
      )}
    </div>
  )
}

export function SearchPanel({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const results = useMemo(() => search(query), [query])

  useEffect(() => {
    document
      .getElementById(`search-option-${active}`)
      ?.scrollIntoView({ block: "nearest" })
  }, [active])

  const go = (page: PageLink | undefined) => {
    if (!page) return
    onSelect()
    void navigate(page.href)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 }
    const move = moves[event.key]
    if (move !== undefined) {
      event.preventDefault()
      setActive(
        (current) =>
          (current + move + results.length) % Math.max(results.length, 1),
      )
    } else if (event.key === "Enter") {
      event.preventDefault()
      go(results[active])
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2.5 border-b border-rule px-4">
        <IconSearch
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
        <input
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={
            results[active] ? `search-option-${active}` : undefined
          }
          aria-label="Search the docs"
          placeholder="Search pages and components"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div
        id="search-results"
        role="listbox"
        aria-label="Results"
        className="max-h-[min(60vh,28rem)] overflow-y-auto p-2"
      >
        {results.map((page, index) => (
          <SearchOption
            key={page.href}
            page={page}
            index={index}
            active={index === active}
            onHover={() => setActive(index)}
            onPick={() => go(page)}
          />
        ))}
      </div>
      <p role="status" className="sr-only">
        {results.length === 1 ? "1 result" : `${results.length} results`}
      </p>
      {results.length === 0 && (
        <p className="px-3 pt-8 pb-10 text-center text-sm text-muted-foreground">
          No results for “{query}”
        </p>
      )}
    </div>
  )
}
