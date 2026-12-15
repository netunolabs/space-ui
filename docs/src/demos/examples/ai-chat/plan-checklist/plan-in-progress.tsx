import { useState } from "react"

import {
  PlanChecklist,
  type PlanItem,
  type PlanItemStatus,
} from "@/components/ui/ai-chat/plan-checklist"
import { Button } from "@/components/ui/button"

const steps = [
  {
    id: "datas",
    text: "Ler as datas do varejo de 14 a 20 de dezembro",
    summary: "Ler as datas do varejo",
  },
  {
    id: "prontos",
    text: "Separar os posts que já estão aprovados",
    summary: "Separar os aprovados",
  },
  {
    id: "legendas",
    text: "Escrever as legendas que ainda faltam",
    summary: "Escrever as legendas",
  },
  { id: "agendar", text: "Agendar os 6 posts", summary: "Agendar os posts" },
]

function statusAt(index: number, current: number): PlanItemStatus {
  if (index < current) return "done"
  return index === current ? "active" : "pending"
}

export default function PlanChecklistInProgress() {
  const [current, setCurrent] = useState(0)
  const finished = current === steps.length
  const items: PlanItem[] = steps.map((step, index) => ({
    ...step,
    status: statusAt(index, current),
  }))

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <PlanChecklist
        className="w-full"
        items={items}
        status={finished ? "done" : "running"}
        verb={{
          running: "Montando o calendário",
          done: "Montou o calendário",
        }}
      />
      <Button
        size="compact"
        variant="outline"
        onClick={() => setCurrent((step) => (finished ? 0 : step + 1))}
      >
        {finished ? "Montar de novo" : "Concluir etapa"}
      </Button>
    </div>
  )
}
