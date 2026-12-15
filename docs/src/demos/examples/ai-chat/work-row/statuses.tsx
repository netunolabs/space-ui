import { IconCalendarTime } from "@tabler/icons-react"
import { useState } from "react"

import {
  WorkRow,
  WorkRowLines,
  type WorkRowStatus,
} from "@/components/ui/ai-chat/work-row"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const statuses: { value: WorkRowStatus; label: string }[] = [
  { value: "running", label: "Rodando" },
  { value: "done", label: "Concluída" },
  { value: "error", label: "Com erro" },
  { value: "stopped", label: "Parada" },
]

export default function WorkRowStatuses() {
  const [status, setStatus] = useState<WorkRowStatus>("running")
  const [startedAt, setStartedAt] = useState(() => Date.now())

  const choose = (next: WorkRowStatus) => {
    if (next === "running") setStartedAt(Date.now())
    setStatus(next)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-4">
      <SegmentedControl
        aria-label="Status da etapa"
        value={status}
        onValueChange={(next) => next && choose(next)}
      >
        {statuses.map((item) => (
          <SegmentedControlItem key={item.value} value={item.value}>
            {item.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <WorkRow
        className="w-full"
        icon={IconCalendarTime}
        verb={{ running: "Agendando", done: "Agendou", failed: "Agendar" }}
        object="o Reels Rotina da noite para qui, 18 dez"
        status={status}
        startedAt={startedAt}
        duration={4}
      >
        {status === "error" && (
          <WorkRowLines>
            <p>
              O Instagram recusou o horário: a conta já tem dois Reels marcados
              para quinta às 19:00.
            </p>
          </WorkRowLines>
        )}
      </WorkRow>
    </div>
  )
}
