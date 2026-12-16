import { useState } from "react"

import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"
import { Button } from "@/components/ui/button"

const writer = { label: "Writer", hue: "aurora", href: "#writer" } as const

const exchange = [
  {
    id: "request",
    kind: "sent",
    text: "I need a subject line for the New Year's email, up to 40 characters.",
  },
  {
    id: "reply",
    kind: "received",
    text: "Three options: “Your 2027 starts with 20% off”, “A New Year's gift for you” and “New year, new skin”.",
  },
  {
    id: "choice",
    kind: "sent",
    text: "I'll go with the first one. Can you adapt it for push too?",
  },
] as const

export default function GeneratedConversationMessageExpandAll() {
  const [openIds, setOpenIds] = useState<string[]>([])
  const allOpen = openIds.length === exchange.length

  const toggle = (id: string, open: boolean) =>
    setOpenIds((current) =>
      open ? [...current, id] : current.filter((item) => item !== id),
    )

  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <Button
        size="compact"
        variant="quiet"
        className="mb-1 self-end"
        onClick={() => setOpenIds(allOpen ? [] : exchange.map(({ id }) => id))}
      >
        {allOpen ? "Collapse all" : "Open all"}
      </Button>
      {exchange.map(({ id, kind, text }) => (
        <PeerAgentMessage
          key={id}
          kind={kind}
          agent={writer}
          preview={text}
          open={openIds.includes(id)}
          onOpenChange={(open) => toggle(id, open)}
        />
      ))}
    </div>
  )
}
