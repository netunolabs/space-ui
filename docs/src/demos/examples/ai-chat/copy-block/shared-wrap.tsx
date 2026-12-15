import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const links = [
  {
    label: "Link do story",
    url: "https://example.com/kit-natal?utm_source=instagram&utm_medium=story&utm_campaign=kit_natal_2026&utm_content=unboxing",
  },
  {
    label: "Link do anúncio",
    url: "https://example.com/kit-natal?utm_source=meta&utm_medium=paid_social&utm_campaign=kit_natal_2026&utm_content=video_30s",
  },
]

export default function CopyBlockSharedWrap() {
  const [wrap, setWrap] = useState(false)

  return (
    <AgentMessage agentName="Gestor de tráfego" className="w-full max-w-xl">
      <p>Montei um link com UTM para cada lugar:</p>
      {links.map((link) => (
        <CopyBlock
          key={link.label}
          label={link.label}
          variant="code"
          text={link.url}
          wrap={wrap}
          onWrapChange={setWrap}
          announcement="Link copiado"
        />
      ))}
    </AgentMessage>
  )
}
