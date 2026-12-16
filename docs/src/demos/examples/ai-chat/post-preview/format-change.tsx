import { useEffect, useState } from "react"

import {
  type PostFormat,
  PostPreview,
  type PostStatus,
} from "@/components/ui/ai-chat/post-preview"

export default function PostPreviewFormatChange() {
  const [format, setFormat] = useState<PostFormat>("feed")
  const [cropping, setCropping] = useState(false)
  const [status, setStatus] = useState<PostStatus>("draft")

  useEffect(() => {
    if (!cropping) return
    const timer = setTimeout(() => setCropping(false), 1500)
    return () => clearTimeout(timer)
  }, [cropping])

  return (
    <PostPreview
      handle="lumicosmetics"
      media={[
        {
          src: "/scenery/kanab-canyon.jpg",
          alt: "Stone towers in the mist above a stream among the rocks",
        },
      ]}
      formats={["feed", "stories", "reels"]}
      format={format}
      onFormatChange={(next) => {
        setFormat(next)
        setCropping(true)
        setStatus("draft")
      }}
      mediaPending={cropping}
      status={status}
      defaultCaption="Summer calls for a light sunscreen that never feels heavy, even in 40-degree heat. #summer #sunscreen"
      bestTime="Sat, 10:00"
      onApprove={() => setStatus("approved")}
    />
  )
}
