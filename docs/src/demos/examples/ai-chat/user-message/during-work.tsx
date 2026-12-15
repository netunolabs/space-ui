import { useEffect, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  UserMessage,
  UserMessageActions,
  type WorkStatus,
} from "@/components/ui/ai-chat/user-message"

const followUp = "Coloca também o cupom NATAL10 na terceira opção."

export default function UserMessageDuringWork() {
  const [status, setStatus] = useState<WorkStatus>("joining")

  useEffect(() => {
    const pickedUp = setTimeout(() => setStatus("sent"), 2500)
    return () => clearTimeout(pickedUp)
  }, [])

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <AgentMessage agentName="Community manager" streaming>
        <p>Escrevendo as três opções de legenda para o carrossel…</p>
      </AgentMessage>
      <UserMessage
        text={followUp}
        workStatus={status}
        actions={<UserMessageActions text={followUp} />}
      />
    </div>
  )
}
