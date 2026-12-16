import { useEffect, useState } from "react"

import {
  ImageViewer,
  type MediaItem,
} from "@/components/ui/ai-chat/image-viewer"
import { Button } from "@/components/ui/button"

const variations: MediaItem[] = [
  {
    src: "/scenery/white-terraces.jpg",
    alt: "White limestone terraces reflected in a lake",
    caption: "Summer ad variation 1",
  },
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Waterfall between mountains in golden light",
    caption: "Summer ad variation 2",
  },
  {
    src: "/scenery/twilight.jpg",
    alt: "Red dusk sky over the forest",
    caption: "Summer ad variation 3",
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
        View the variations
      </Button>
      <ImageViewer
        items={items}
        open={open}
        onOpenChange={setOpen}
        title="Summer ad variations"
      />
    </>
  )
}
