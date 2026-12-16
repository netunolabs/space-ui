import { useEffect, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import { MessageActions } from "@/components/ui/ai-chat/message-actions"
import {
  RetryAction,
  VersionSwitcher,
} from "@/components/ui/ai-chat/message-versions"

type Version = { title: string; caption: string }

const repliedAt = "2026-12-10T14:32:00-03:00"

const earlier: Version[] = [
  {
    title: "Revised caption:",
    caption:
      "Lumi Holiday Kit: a gift that takes care of the people you love, with free shipping and delivery within 2 business days. #holidaygift",
  },
  {
    title: "Shorter version:",
    caption: "Lumi Holiday Kit: a gift that cares, delivered in 2 days.",
  },
  {
    title: "More casual version:",
    caption:
      "Stuck on what to give? The Lumi Holiday Kit has you covered and still arrives in 2 days. #holidaygift",
  },
]

const rewrites: Record<string, Version> = {
  again: {
    title: "Another version:",
    caption:
      "The gift that cares for those you love: Lumi Holiday Kit, delivered within 2 business days. #holidaygift",
  },
  shorter: {
    title: "Shorter version:",
    caption: "Lumi Holiday Kit: care as a gift, in 2 days.",
  },
  longer: {
    title: "Longer version:",
    caption:
      "Serum, moisturizer and an embroidered pouch in a box ready to give. The Lumi Holiday Kit arrives within 2 business days, with free shipping until Dec 20. #holidaygift",
  },
  formal: {
    title: "More formal version:",
    caption:
      "Lumi Holiday Kit: a selection of skincare to give as a gift, delivered within 2 business days. #holidaygift",
  },
  casual: {
    title: "More casual version:",
    caption:
      "A gift sorted in 2 days? Yes, please: Lumi Holiday Kit, with free shipping until Dec 20. #holidaygift",
  },
  different: {
    title: "Another approach:",
    caption:
      "Whoever takes care of you all year deserves some care for the holidays too. Lumi Holiday Kit. #holidaygift",
  },
}

export default function RetryAndVersionsDemo() {
  const [versions, setVersions] = useState(earlier)
  const [current, setCurrent] = useState(1)
  const [request, setRequest] = useState<string | null>(null)
  const generating = request !== null
  const { title, caption } = versions[current]

  useEffect(() => {
    if (request === null) return
    const reply = setTimeout(() => {
      setVersions([...versions, rewrites[request] ?? rewrites.again])
      setCurrent(versions.length)
      setRequest(null)
    }, 1200)
    return () => clearTimeout(reply)
  }, [request, versions])

  return (
    <AgentMessage
      agentName="Copy editor"
      className="w-full max-w-xl"
      dimmed={generating}
      actions={
        <MessageActions reveal="always" time={repliedAt}>
          <VersionSwitcher
            value={generating ? versions.length : current}
            count={generating ? versions.length + 1 : versions.length}
            generating={generating}
            onValueChange={setCurrent}
          />
          <CopyAction size="xs" side="bottom" text={caption} />
          <RetryAction
            onRetry={() => setRequest("again")}
            onRetryWith={setRequest}
            disabledReason={
              generating ? "Generating another version" : undefined
            }
          />
        </MessageActions>
      }
    >
      <p>{title}</p>
      <p>{caption}</p>
    </AgentMessage>
  )
}
