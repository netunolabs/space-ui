import { IconBrandTiktok } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { Button } from "@/components/ui/button"

export default function ComposerConnectFirst() {
  const composer = useRef<ComposerApi>(null)
  const [connected, setConnected] = useState(false)
  const [idea, setIdea] = useState("")

  useEffect(() => {
    if (connected) composer.current?.focus()
  }, [connected])

  return (
    <Composer
      className="w-full max-w-xl"
      apiRef={composer}
      label="Message to TikTok videos"
      shortcut={null}
      disabled={!connected}
      placeholder={
        connected
          ? "Ask for a script or a video idea"
          : "Connect TikTok to chat with this agent"
      }
      value={idea}
      onValueChange={setIdea}
      onSubmit={() => setIdea("")}
      end={
        connected ? (
          <SendButton
            hasDraft={idea.trim() !== ""}
            onSend={() => setIdea("")}
          />
        ) : (
          <Button
            variant="raised"
            size="compact"
            onClick={() => setConnected(true)}
          >
            <IconBrandTiktok aria-hidden="true" />
            Connect TikTok
          </Button>
        )
      }
    />
  )
}
