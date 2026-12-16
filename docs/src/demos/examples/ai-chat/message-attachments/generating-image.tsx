import { useEffect, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { MessageImage } from "@/components/ui/ai-chat/message-attachments"
import { Button } from "@/components/ui/button"

const banners = [
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "New Year banner: mountains and a waterfall in golden light",
  },
  {
    src: "/scenery/twilight.jpg",
    alt: "New Year banner: red dusk sky over the forest",
  },
]

export default function MessageImageGenerating() {
  const [version, setVersion] = useState(0)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (!generating) return
    const timer = setTimeout(() => {
      setVersion((current) => (current + 1) % banners.length)
      setGenerating(false)
    }, 1500)
    return () => clearTimeout(timer)
  }, [generating])

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <AgentMessage
        agentName="Designer"
        streaming={generating}
        className="w-full"
      >
        <p>
          {generating
            ? "Generating another banner for the New Year email…"
            : "The New Year email banner, at 1600 × 1000:"}
        </p>
        <MessageImage
          {...banners[version]}
          width={1600}
          height={1000}
          pending={generating}
        />
      </AgentMessage>
      <Button
        size="compact"
        variant="outline"
        disabled={generating}
        focusableWhenDisabled
        onClick={() => setGenerating(true)}
      >
        Generate another
      </Button>
    </div>
  )
}
