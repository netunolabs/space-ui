import {
  PlanChecklist,
  type PlanItem,
} from "@/components/ui/ai-chat/plan-checklist"

const plan: PlanItem[] = [
  { id: "metricas", text: "Ler as métricas da semana", status: "done" },
  { id: "melhores", text: "Escolher os 3 melhores posts", status: "active" },
  { id: "resumo", text: "Escrever o resumo", status: "pending" },
  {
    id: "pautas",
    text: "Sugerir pautas para a próxima semana",
    status: "pending",
  },
]

export default function PlanChecklistDemo() {
  return (
    <PlanChecklist
      className="w-full max-w-xl"
      status="running"
      items={plan}
      explanation="Escolho pelos salvamentos, não pelas curtidas: foi o que mais vendeu o Kit Natal em novembro."
    />
  )
}
