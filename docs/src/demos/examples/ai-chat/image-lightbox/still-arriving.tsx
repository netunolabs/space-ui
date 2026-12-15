import { useEffect, useState } from "react"

import {
  ImageViewer,
  type MediaItem,
} from "@/components/ui/ai-chat/image-viewer"
import { Button } from "@/components/ui/button"

const variations: MediaItem[] = [
  {
    src: "/scenery/white-terraces.jpg",
    alt: "Terraços brancos de calcário refletidos num lago",
    caption: "Variação 1 do anúncio de verão",
  },
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Cachoeira entre montanhas sob luz dourada",
    caption: "Variação 2 do anúncio de verão",
  },
  {
    src: "/scenery/twilight.jpg",
    alt: "Céu vermelho do entardecer sobre a floresta",
    caption: "Variação 3 do anúncio de verão",
  },
]

export default function ImageViewerStillArriving() {
  const [open, setOpen] = useState(false)
  const [arrived, setArrived] = useState(1)
  const items = variations.map((item, index) =>
    index < arrived ? item : { ...item, pending: true },
  )

  useEffect(() => {
    if (!open || arrived >= variations.length) return
    const timer = setTimeout(() => setArrived((count) => count + 1), 2000)
    return () => clearTimeout(timer)
  }, [open, arrived])

  return (
    <>
      <Button
        variant="outline"
        size="compact"
        onClick={() => {
          setArrived(1)
          setOpen(true)
        }}
      >
        Ver as variações
      </Button>
      <ImageViewer
        items={items}
        open={open}
        onOpenChange={setOpen}
        title="Variações do anúncio de verão"
      />
    </>
  )
}
