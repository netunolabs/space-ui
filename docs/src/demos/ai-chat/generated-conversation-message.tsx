import { formatCurrency, formatDate } from "@/components/ui/ai-chat/chat-format"
import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"

const budgetAgent = {
  label: "Controle de verba",
  hue: "nebulosa",
  href: "#agente-controle-de-verba",
} as const

const extra = formatCurrency(2000)
const spent = formatCurrency(9840)
const budget = formatCurrency(12_000)
const pace = formatCurrency(656)

export default function GeneratedConversationMessageDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <PeerAgentMessage
        kind="sent"
        agent={budgetAgent}
        preview="Quanto ainda dá para investir no Kit Natal até o dia 24?"
      />
      <PeerAgentMessage
        kind="received"
        agent={budgetAgent}
        preview={`O limite de dezembro está em 82%. Posso liberar mais ${extra} se você aprovar. Gasto até hoje: ${spent} de ${budget}, no ritmo de ${pace} por dia.`}
      >
        <p>
          O limite de dezembro está em 82%. Posso liberar mais {extra} se você
          aprovar.
        </p>
        <ul>
          <li>
            Gasto até hoje: {spent} de {budget}
          </li>
          <li>Ritmo atual: {pace} por dia</li>
          <li>Sem ajuste, a verba acaba em {formatDate("2026-12-19")}</li>
        </ul>
        <p>
          Os {extra} cobrem até o dia 24 no mesmo ritmo. A aprovação está na
          faixa acima do campo de mensagem.
        </p>
      </PeerAgentMessage>
    </div>
  )
}
