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
  { id: "guia-2026", name: "guia-da-marca-2026.pdf", kind: "file" },
  {
    id: "vitrine-verao",
    name: "vitrine-verao.jpg",
    kind: "image",
    src: "/scenery/white-terraces.jpg",
  },
  {
    id: "serra-campanha",
    name: "serra-campanha.jpg",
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
        label="Mensagem para Criação"
        shortcut={null}
        placeholder="Peça uma peça nova ou uma adaptação"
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
            <DialogTitle>Banco da marca</DialogTitle>
            <DialogDescription>
              Escolha o que vai junto com o pedido.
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
