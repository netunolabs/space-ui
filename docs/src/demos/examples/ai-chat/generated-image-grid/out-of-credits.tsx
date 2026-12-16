import { useEffect, useState } from "react"

import {
  type GeneratedImage,
  GeneratedImages,
  type GenerationStatus,
} from "@/components/ui/ai-chat/generated-images"

const affordable: GeneratedImage[] = [
  {
    id: "window-1",
    src: "/scenery/pink-terraces.jpg",
    alt: "Pink terraces with steam over a lake",
  },
  {
    id: "window-2",
    src: "/scenery/white-terraces.jpg",
    alt: "White terraces reflected in the water",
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
        prompt="Summer window display with the Lumi Termas line"
        reason="This request uses 4 credits and 2 are left. Credits renew on January 1."
        affordable={2}
        credits={{ used: 2, left: 0 }}
        onGenerateAffordable={() => setStatus("generating")}
        onSeePlans={() => setPlansOpened(true)}
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {plansOpened && status === "no-credits" && "Opening the plans…"}
      </p>
    </div>
  )
}
