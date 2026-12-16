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
    alt: "Stone towers in the mist above a stream",
    caption: "Option 1 · canyon in the mist",
    width: 690,
    height: 800,
  },
  {
    src: "/scenery/pink-terraces.jpg",
    alt: "Pink terraces with steam stepping down to a lake",
    caption: "Option 2 · terraces at dusk",
    width: 800,
    height: 498,
  },
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Calm sea with a sailboat under light clouds",
    caption: "Option 3 · calm sea",
    width: 800,
    height: 521,
  },
]

function downloadCover(item: MediaItem, index: number) {
  if (!item.src) return
  const link = Object.assign(document.createElement("a"), {
    href: item.src,
    download: `gift-guide-cover-${index + 1}.jpg`,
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
          Gift guide cover:{" "}
          <span className="text-muted-foreground">option {cover + 1}</span>
        </p>
        <Button
          variant="outline"
          size="compact"
          onClick={() => {
            setShown(cover)
            setOpen(true)
          }}
        >
          Change the cover
        </Button>
      </div>
      <ImageViewer
        items={covers}
        index={shown}
        onIndexChange={setShown}
        open={open}
        onOpenChange={setOpen}
        title="Gift guide cover options"
        onDownload={downloadCover}
        actions={(_, index) => (
          <ImageViewerAction
            label="Use as cover"
            icon={IconStar}
            aria-pressed={cover === index}
            onClick={() => setCover(index)}
          />
        )}
      />
    </div>
  )
}
