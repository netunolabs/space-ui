import { useEffect, useState } from "react"

import {
  type GeneratedImage,
  GeneratedImages,
  type GenerationStatus,
} from "@/components/ui/ai-chat/generated-images"

const affordable: GeneratedImage[] = [
  {
    id: "vitrine-1",
    src: "/scenery/pink-terraces.jpg",
    alt: "Terraços rosados com vapor sobre um lago",
  },
  {
    id: "vitrine-2",
    src: "/scenery/white-terraces.jpg",
    alt: "Terraços brancos refletidos na água",
  },
]

function imagesFor(status: GenerationStatus): GeneratedImage[] {
  if (status === "no-credits") return []
  if (status === "ready") return affordable
  return affordable.map(({ id, alt }) => ({ id, alt, state: "generating" }))
}

export default function GeneratedImagesOutOfCredits() {
  const [status, setStatus] = useState<GenerationStatus>("no-credits")
  const [plansOpened, setPlansOpened] = useState(false)

  useEffect(() => {
    if (status !== "generating") return
    const timer = setTimeout(() => setStatus("ready"), 2000)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="w-full max-w-md">
      <GeneratedImages
        status={status}
        images={imagesFor(status)}
        prompt="Vitrine de verão com a linha Lumi Termas"
        reason="Este pedido usa 4 créditos e restam 2. Os créditos renovam em 1º de janeiro."
        affordable={2}
        credits={{ used: 2, left: 0 }}
        onGenerateAffordable={() => setStatus("generating")}
        onSeePlans={() => setPlansOpened(true)}
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {plansOpened && status === "no-credits" && "Abrindo os planos…"}
      </p>
    </div>
  )
}
