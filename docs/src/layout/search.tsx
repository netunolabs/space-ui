import { IconSearch } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { SearchPanel } from "./search-panel"

export function Search() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-8 items-center gap-2 rounded-lg border border-input px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-soft hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring sm:w-60"
      >
        <IconSearch aria-hidden="true" className="size-4" />
        <span className="sr-only sm:not-sr-only sm:flex-1 sm:text-left">
          Search
        </span>
        <kbd className="hidden font-mono text-[11px] sm:inline">⌘K</kbd>
      </button>
      <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
        <DialogContent
          showCloseButton={false}
          className="mt-[12vh] mb-auto w-[min(36rem,calc(100%-2rem))] gap-0 overflow-hidden p-0"
        >
          <DialogTitle className="sr-only">Search the docs</DialogTitle>
          <SearchPanel onSelect={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
