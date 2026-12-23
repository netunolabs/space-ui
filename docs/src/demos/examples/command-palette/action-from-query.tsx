import { IconMessage, IconPlus } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/ui/command-palette"

const conversations = {
  id: "conversations",
  label: "Conversations",
  items: [
    { value: "ana", label: "Ana Ribeiro", icon: <IconMessage /> },
    { value: "holiday", label: "Holiday campaign", icon: <IconMessage /> },
  ],
}

export default function CommandPaletteActionFromQuery() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const create = {
    value: "create",
    label: `New conversation: ${query}`,
    icon: <IconPlus />,
    keywords: [query],
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Find or create
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        title="Find or create a conversation"
        query={query}
        onQueryChange={setQuery}
        groups={
          query
            ? [conversations, { id: "new", items: [create] }]
            : [conversations]
        }
        onSelect={() => setQuery("")}
      />
    </>
  )
}
