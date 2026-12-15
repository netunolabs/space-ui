import { useState } from "react"

import {
  AgentHeader,
  type AgentStatus,
} from "@/components/ui/ai-chat/agent-header"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const options: { value: AgentStatus; label: string }[] = [
  { value: "idle", label: "Parado" },
  { value: "working", label: "Trabalhando" },
  { value: "waiting", label: "Aguardando" },
  { value: "failed", label: "Falhou" },
  { value: "disconnected", label: "Sem conta" },
]

export default function AgentHeaderStatuses() {
  const [status, setStatus] = useState<AgentStatus>("working")

  return (
    <div className="grid w-full max-w-xl gap-3">
      <SegmentedControl<AgentStatus>
        aria-label="Estado do agente"
        size="compact"
        value={status}
        onValueChange={(next) => next && setStatus(next)}
      >
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <div className="overflow-hidden rounded-xl ring-1 ring-border">
        <AgentHeader
          agent={{ name: "Relatórios", hue: "netuno" }}
          status={status}
          title="Fechamento de novembro"
          className="border-b-0"
        />
      </div>
    </div>
  )
}
