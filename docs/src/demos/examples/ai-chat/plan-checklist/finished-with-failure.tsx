import {
  PlanChecklist,
  type PlanItem,
} from "@/components/ui/ai-chat/plan-checklist"

const report: PlanItem[] = [
  { id: "instagram", text: "Ler as métricas do Instagram", status: "done" },
  {
    id: "google",
    text: "Ler as métricas do Google Ads: o acesso expirou",
    status: "failed",
  },
  { id: "comparar", text: "Comparar com a semana passada", status: "done" },
  { id: "resumo", text: "Escrever o resumo da semana", status: "done" },
]

export default function PlanChecklistFinishedWithFailure() {
  return (
    <PlanChecklist
      className="w-full max-w-xl"
      status="done"
      duration={52}
      defaultOpen
      items={report}
      verb={{ running: "Fechando o relatório", done: "Fechou o relatório" }}
      explanation="Segui sem o Google Ads: o resumo fala só de Instagram e Meta Ads."
    />
  )
}
