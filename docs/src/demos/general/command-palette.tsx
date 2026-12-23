import { IconFile, IconMessage } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/ui/command-palette"

const groups = [
  {
    id: "conversations",
    label: "Conversations",
    items: [
      {
        value: "Ana Ribeiro",
        label: "Ana Ribeiro",
        hint: "Design",
        icon: <IconMessage />,
      },
      {
        value: "Holiday campaign",
        label: "Holiday campaign",
        hint: "4 people",
        icon: <IconMessage />,
      },
    ],
  },
  {
    id: "files",
    label: "Files",
    items: [
      {
        value: "Brand guide.pdf",
        label: "Brand guide.pdf",
        hint: "Brand",
        icon: <IconFile />,
      },
    ],
  },
]

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState("nothing yet")

  return (
    <div className="grid justify-items-center gap-3 text-sm">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Search everything
      </Button>
      <p className="text-muted-foreground">Opened: {picked}</p>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        onSelect={setPicked}
        placeholder="Search conversations and files"
      />
    </div>
  )
}
