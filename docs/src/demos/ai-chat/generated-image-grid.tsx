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
    alt: "Cânion em tons quentes, com um rio ao fundo",
  },
  {
    id: "2",
    src: "/scenery/kanab-canyon.jpg",
    alt: "Cânion com torres de pedra na névoa e um riacho entre as rochas",
  },
  {
    id: "3",
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de rocha à beira de um mar azul",
  },
  {
    id: "4",
    src: "/scenery/pink-terraces.jpg",
    alt: "Terraços rosados com vapor descendo até um lago entre montanhas",
  },
]

function downloadImage(id: string) {
  const image = images.find((item) => item.id === id)
  if (!image?.src) return
  const link = document.createElement("a")
  link.href = image.src
  link.download = `kit-natal-${id}.jpg`
  link.click()
}

export default function GeneratedImageGridDemo() {
  const [inCarousel, setInCarousel] = useState<string[]>([])

  return (
    <div className="w-full max-w-xl">
      <GeneratedImages
        images={images}
        ratio="4:5"
        prompt="Kit Natal sobre mesa de madeira, luz de fim de tarde"
        credits={{ used: 4, left: 36 }}
        defaultSelected={["2", "4"]}
        onUse={setInCarousel}
        onDownload={downloadImage}
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {inCarousel.length > 0 &&
          `${formatCount(inCarousel.length, "imagem foi", "imagens foram")} para o post do Kit Natal.`}
      </p>
    </div>
  )
}
