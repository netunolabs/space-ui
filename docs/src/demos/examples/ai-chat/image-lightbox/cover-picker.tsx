import { IconStar } from "@tabler/icons-react"
import { useState } from "react"

import {
  ImageViewer,
  ImageViewerAction,
  type MediaItem,
} from "@/components/ui/ai-chat/image-viewer"
import { Button } from "@/components/ui/button"

const covers: MediaItem[] = [
  {
    src: "/scenery/kanab-canyon.jpg",
    alt: "Torres de pedra na névoa sobre um riacho",
    caption: "Opção 1 · cânion na névoa",
    width: 690,
    height: 800,
  },
  {
    src: "/scenery/pink-terraces.jpg",
    alt: "Terraços rosados com vapor descendo até um lago",
    caption: "Opção 2 · terraços ao entardecer",
    width: 800,
    height: 498,
  },
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Mar calmo com um veleiro sob nuvens claras",
    caption: "Opção 3 · mar calmo",
    width: 800,
    height: 521,
  },
]

function downloadCover(item: MediaItem, index: number) {
  if (!item.src) return
  const link = Object.assign(document.createElement("a"), {
    href: item.src,
    download: `capa-guia-de-presentes-${index + 1}.jpg`,
  })
  link.click()
}

export default function ImageViewerCoverPicker() {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(0)
  const [cover, setCover] = useState(0)

  return (
    <div className="flex items-center gap-4">
      <img
        src={covers[cover].src}
        alt={covers[cover].alt}
        className="size-24 rounded-lg object-cover"
      />
      <div className="grid justify-items-start gap-2 text-sm">
        <p>
          Capa do guia de presentes:{" "}
          <span className="text-muted-foreground">opção {cover + 1}</span>
        </p>
        <Button
          variant="outline"
          size="compact"
          onClick={() => {
            setShown(cover)
            setOpen(true)
          }}
        >
          Trocar a capa
        </Button>
      </div>
      <ImageViewer
        items={covers}
        index={shown}
        onIndexChange={setShown}
        open={open}
        onOpenChange={setOpen}
        title="Opções de capa do guia de presentes"
        onDownload={downloadCover}
        actions={(_, index) => (
          <ImageViewerAction
            label="Usar como capa"
            icon={IconStar}
            aria-pressed={cover === index}
            onClick={() => setCover(index)}
          />
        )}
      />
    </div>
  )
}
