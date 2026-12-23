import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/ui/command-palette"

const pages = {
  id: "pages",
  label: "Go to",
  items: [
    { value: "calendar", label: "Calendar" },
    { value: "results", label: "Results" },
    { value: "settings", label: "Settings" },
  ],
}

export default function CommandPaletteShortcut() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.key !== "j" || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setOpen((now) => !now)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <Button
        variant="outline"
        aria-keyshortcuts="Meta+J Control+J"
        onClick={() => setOpen(true)}
      >
        Go to… <kbd className="text-xs text-muted-foreground">⌘J</kbd>
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        title="Go to a page"
        groups={[pages]}
        onSelect={() => undefined}
      />
    </>
  )
}
