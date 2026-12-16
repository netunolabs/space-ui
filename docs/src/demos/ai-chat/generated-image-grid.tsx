import { useState } from "react"

import { formatCount } from "@/components/ui/ai-chat/chat-format"
import {
  type GeneratedImage,
  GeneratedImages,
} from "@/components/ui/ai-chat/generated-images"

const images: GeneratedImage[] = [
  {
    id: "1",
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Canyon in warm tones, with a river in the background",
  },
  {
    id: "2",
    src: "/scenery/kanab-canyon.jpg",
    alt: "Canyon with stone towers in the mist and a stream between the rocks",
  },
  {
    id: "3",
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch beside a blue sea",
  },
  {
    id: "4",
    src: "/scenery/pink-terraces.jpg",
    alt: "Pink terraces with steam stepping down to a lake between mountains",
  },
]

function downloadImage(id: string) {
  const image = images.find((item) => item.id === id)
  if (!image?.src) return
  const link = document.createElement("a")
  link.href = image.src
  link.download = `holiday-kit-${id}.jpg`
  link.click()
}

export default function GeneratedImageGridDemo() {
  const [inCarousel, setInCarousel] = useState<string[]>([])

  return (
    <div className="w-full max-w-xl">
      <GeneratedImages
        images={images}
        ratio="4:5"
        prompt="Holiday Kit on a wooden table, late afternoon light"
        credits={{ used: 4, left: 36 }}
        defaultSelected={["2", "4"]}
        onUse={setInCarousel}
        onDownload={downloadImage}
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {inCarousel.length > 0 &&
          `${formatCount(inCarousel.length, "image went", "images went")} to the Holiday Kit post.`}
      </p>
    </div>
  )
}
