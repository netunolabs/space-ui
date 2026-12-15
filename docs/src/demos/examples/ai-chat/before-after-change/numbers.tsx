import { ChangeDiff } from "@/components/ui/ai-chat/change-diff"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"

const budget = [300, 450]
const [before, after] = budget.map((value) =>
  formatCurrency(value, { cents: false }),
)
const [from, to] = budget.map((value) => formatCurrency(value))

export default function ChangeDiffNumbers() {
  return (
    <div className="grid w-full max-w-xl">
      <ChangeDiff
        kind="budget"
        verb="Alterou o orçamento do"
        object="Remarketing dezembro"
        tally={`${before} → ${after}/dia`}
        title={`Alterou o orçamento do Remarketing dezembro, de ${before} para ${after} por dia`}
        duration={3}
        defaultOpen
        value={{
          label: "Orçamento diário",
          from,
          to,
          note: "a partir de amanhã, 00:00",
        }}
      />
      <ChangeDiff
        kind="schedule"
        verb="Mudou o horário do"
        object="Reels Embrulho em 1 minuto"
        duration={2}
        value={{
          label: "Publicação",
          from: "qua, 17 dez, 12:00",
          to: "qua, 17 dez, 19:00",
          note: "quando o público mais salva",
        }}
      />
      <ChangeDiff
        kind="audience"
        verb="Revisou o público do"
        object="anúncio Kit Natal em vídeo"
        duration={4}
        unchanged="Sem mudança: o público já exclui quem comprou nos últimos 30 dias."
      />
    </div>
  )
}
