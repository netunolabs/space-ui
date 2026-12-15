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
      handle="lumicosmeticos"
      media={[
        {
          src: "/scenery/kanab-canyon.jpg",
          alt: "Torres de pedra na névoa sobre um riacho entre as rochas",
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
      defaultCaption="Verão pede protetor leve, que não pesa nem no calor de 40 graus. #verao #protetorsolar"
      bestTime="sáb, 10h"
      onApprove={() => setStatus("approved")}
    />
  )
}
