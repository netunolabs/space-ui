import { IconMessage, IconPlus } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/ui/command-palette"

export default function CommandPaletteActionFromQuery() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [names, setNames] = useState(["Ana Ribeiro", "Holiday campaign"])
  const name = query.trim()

  const conversations = {
    id: "conversations",
    label: "Conversations",
    items: names.map((label) => ({
      value: `open:${label}`,
      label,
      icon: <IconMessage />,
    })),
  }
  const create = {
    id: "new",
    items: [
      {
        value: "create",
        label: `New conversation: ${name}`,
        icon: <IconPlus />,
        keywords: [query],
      },
    ],
  }

  return (
    <div className="grid justify-items-center gap-3 text-sm">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Find or create
      </Button>
      <p className="text-muted-foreground">{names.join(", ")}</p>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        title="Find or create a conversation"
        query={query}
        onQueryChange={setQuery}
        groups={name ? [conversations, create] : [conversations]}
        onSelect={(value) => {
          if (value === "create") setNames((now) => [...now, name])
          setQuery("")
        }}
      />
    </div>
  )
}
