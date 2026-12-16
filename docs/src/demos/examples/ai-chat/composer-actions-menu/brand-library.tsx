import { useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import {
  ComposerMenu,
  type ComposerMenuAction,
} from "@/components/ui/ai-chat/composer-menu"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const library: ComposerAttachment[] = [
  { id: "guide-2026", name: "brand-guide-2026.pdf", kind: "file" },
  {
    id: "summer-window",
    name: "summer-window.jpg",
    kind: "image",
    src: "/scenery/white-terraces.jpg",
  },
  {
    id: "mountain-campaign",
    name: "mountain-campaign.jpg",
    kind: "image",
    src: "/scenery/sierra-nevada.jpg",
  },
]

export default function ComposerMenuBrandLibrary() {
  const composer = useRef<ComposerApi>(null)
  const [browsing, setBrowsing] = useState(false)
  const [picked, setPicked] = useState<ComposerAttachment[]>([])

  const choose = (action: ComposerMenuAction) => {
    if (action === "brand") setBrowsing(true)
  }

  const attach = (item: ComposerAttachment) => {
    setPicked((list) =>
      list.some((entry) => entry.id === item.id) ? list : [...list, item],
    )
    setBrowsing(false)
  }

  return (
    <>
      <Composer
        className="w-full max-w-xl"
        apiRef={composer}
        label="Message to Creative"
        shortcut={null}
        placeholder="Ask for a new piece or an adaptation"
        tray={
          <ComposerAttachments
            items={picked}
            onRemove={(id) =>
              setPicked((list) => list.filter((entry) => entry.id !== id))
            }
          />
        }
        start={
          <ComposerMenu actions={["brand", "mention"]} onSelect={choose} />
        }
      />
      <Dialog open={browsing} onOpenChange={setBrowsing}>
        <DialogContent finalFocus={() => composer.current?.editor() ?? null}>
          <DialogHeader>
            <DialogTitle>Brand library</DialogTitle>
            <DialogDescription>
              Choose what goes along with the request.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-1">
            {library.map((item) => (
              <li key={item.id}>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => attach(item)}
                >
                  {item.name}
                </Button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}
