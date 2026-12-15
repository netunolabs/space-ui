import { useEffect, useState } from "react"

import {
  type GeneratedImage,
  GeneratedImages,
} from "@/components/ui/ai-chat/generated-images"
import { Button } from "@/components/ui/button"

const results: GeneratedImage[] = [
  { id: "mar", src: "/scenery/calm-sea.jpg", alt: "Mar calmo com um veleiro" },
  {
    id: "entardecer",
    src: "/scenery/twilight.jpg",
    alt: "Céu vermelho do entardecer sobre a floresta",
  },
  {
    id: "terracos",
    src: "/scenery/white-terraces.jpg",
    alt: "Terraços brancos refletidos num lago",
  },
  {
    id: "cachoeira",
    src: "/scenery/sierra-nevada.jpg",
    alt: "Cachoeira entre montanhas sob luz dourada",
  },
]

const TICK_MS = 500
const TICKS_PER_IMAGE = 5
const STAGGER_TICKS = 2
const lastTick = (results.length - 1) * STAGGER_TICKS + TICKS_PER_IMAGE

function imagesAt(tick: number): GeneratedImage[] {
  return results.map((image, index) => {
    const elapsed = tick - index * STAGGER_TICKS
    if (elapsed >= TICKS_PER_IMAGE) return image
    if (elapsed <= 0) return { id: image.id, alt: image.alt, state: "queued" }
    return {
      id: image.id,
      alt: image.alt,
      state: "generating",
      progress: (elapsed / TICKS_PER_IMAGE) * 100,
    }
  })
}

export default function GeneratedImagesArriving() {
  const [tick, setTick] = useState(0)
  const done = tick >= lastTick

  useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setTick((current) => current + 1), TICK_MS)
    return () => clearTimeout(timer)
  }, [tick, done])

  return (
    <div className="w-full max-w-xl">
      <GeneratedImages
        images={imagesAt(tick)}
        status={done ? "ready" : "generating"}
        ratio="1:1"
        prompt="Protetor solar Lumi na areia, luz de fim de tarde"
      />
      <Button
        variant="outline"
        size="compact"
        disabled={!done}
        focusableWhenDisabled
        onClick={() => setTick(0)}
      >
        Gerar de novo
      </Button>
    </div>
  )
}
