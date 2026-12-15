import { useEffect, useState } from "react"

import {
  type GeneratedImage,
  GeneratedImages,
  type GeneratedImageVersion,
} from "@/components/ui/ai-chat/generated-images"

const retakes: Record<string, GeneratedImageVersion> = {
  arco: { src: "/scenery/zoroaster-peak.jpg", alt: "Pico de pedra num cânion" },
  canion: { src: "/scenery/pink-terraces.jpg", alt: "Terraços rosados" },
  lago: { src: "/scenery/white-terraces.jpg", alt: "Terraços num lago" },
  veleiro: { src: "/scenery/twilight.jpg", alt: "Entardecer vermelho" },
}

const firstBatch: GeneratedImage[] = [
  { id: "arco", src: "/scenery/natural-arch.jpg", alt: "Arco de rocha no mar" },
  {
    id: "canion",
    src: "/scenery/kanab-canyon.jpg",
    alt: "Torres de pedra na névoa",
  },
  { id: "lago", alt: "Terraços num lago", state: "failed" },
  { id: "veleiro", src: "/scenery/calm-sea.jpg", alt: "Veleiro no mar" },
]

const isBusy = (image: GeneratedImage) =>
  image.state === "redoing" ||
  image.state === "upscaling" ||
  image.state === "generating"

function settle(image: GeneratedImage): GeneratedImage {
  const retake = retakes[image.id]
  if (image.state === "generating")
    return { ...image, ...retake, state: "ready" }
  if (image.state === "upscaling")
    return { ...image, state: "ready", upscaled: "2160×2700" }
  if (image.state !== "redoing" || !image.src) return image
  const versions = image.versions ?? [{ src: image.src, alt: image.alt }]
  const next = versions.length % 2 ? retake : versions[0]
  return { ...image, state: "ready", versions: [...versions, next] }
}

export default function GeneratedImagesFixOne() {
  const [images, setImages] = useState(firstBatch)
  const mark = (id: string, state: GeneratedImage["state"]) =>
    setImages((current) =>
      current.map((image) => (image.id === id ? { ...image, state } : image)),
    )

  useEffect(() => {
    if (!images.some(isBusy)) return
    const timer = setTimeout(
      () => setImages((current) => current.map(settle)),
      1800,
    )
    return () => clearTimeout(timer)
  }, [images])

  return (
    <GeneratedImages
      className="w-full max-w-xl"
      images={images}
      prompt="Kit Verão Lumi ao ar livre, luz de meio-dia"
      credits={{ used: 3, left: 33 }}
      onRedo={(id) => mark(id, "redoing")}
      onUpscale={(id) => mark(id, "upscaling")}
      onRetry={(id) => mark(id, "generating")}
    />
  )
}
