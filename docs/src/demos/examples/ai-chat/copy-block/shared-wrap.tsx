import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const links = [
  {
    label: "Story link",
    url: "https://example.com/holiday-kit?utm_source=instagram&utm_medium=story&utm_campaign=holiday_kit_2026&utm_content=unboxing",
  },
  {
    label: "Ad link",
    url: "https://example.com/holiday-kit?utm_source=meta&utm_medium=paid_social&utm_campaign=holiday_kit_2026&utm_content=video_30s",
  },
]

export default function CopyBlockSharedWrap() {
  const [wrap, setWrap] = useState(false)

  return (
    <AgentMessage agentName="Traffic manager" className="w-full max-w-xl">
      <p>I made a UTM link for each place:</p>
      {links.map((link) => (
        <CopyBlock
          key={link.label}
          label={link.label}
          variant="code"
          text={link.url}
          wrap={wrap}
          onWrapChange={setWrap}
          announcement="Link copied"
        />
      ))}
    </AgentMessage>
  )
}
