import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

const requests = [
  {
    label: "Perguntar o que ele faz",
    seconds: 1,
    reply:
      "Oi! Cuido dos posts, dos comentários e dos anúncios da Lumi Cosméticos.",
  },
  {
    label: "Pedir 3 ideias de post",
    seconds: 5,
    reply:
      "Separei 3 ideias para o fim de semana: um tutorial de embrulho, um antes e depois com o sérum e os bastidores da fábrica.",
  },
]

export default function WorkingIndicatorDelayed() {
  const [working, setWorking] = useState(false)
  const [reply, setReply] = useState("")
  const [turn, setTurn] = useState(0)

  const send = (request: (typeof requests)[number]) => {
    setReply("")
    setWorking(true)
    setTurn(turn + 1)
    window.setTimeout(() => {
      setWorking(false)
      setReply(request.reply)
    }, request.seconds * 1000)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <div className="flex flex-wrap gap-2">
        {requests.map((request) => (
          <Button
            key={request.label}
            size="xs"
            variant="outline"
            disabled={working}
            focusableWhenDisabled
            onClick={() => send(request)}
          >
            {request.label}
          </Button>
        ))}
      </div>
      <div className="min-h-16 w-full">
        {reply && (
          <AgentMessage agentName="Community manager">
            <p>{reply}</p>
          </AgentMessage>
        )}
        <WorkingIndicator
          visible={working}
          delay={1500}
          announcement="Community manager está trabalhando"
          turnId={turn}
        />
      </div>
    </div>
  )
}
