import { formatPercent } from "@/components/ui/ai-chat/chat-format"
import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"

const reports = {
  label: "Relatórios",
  hue: "saturno",
  href: "#relatorios",
} as const

export default function GeneratedConversationMessageRoutine() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <PeerAgentMessage
        kind="routine"
        lead="Rotina mensal · dia 1, 07:00"
        agent={reports}
        preview="Fechamento de novembro: alcance, seguidores e o melhor post."
        defaultOpen
      >
        <p>Fechamento de novembro:</p>
        <ul>
          <li>Alcance: 182 mil ({formatPercent(14, { signed: true })})</li>
          <li>Seguidores: 24.310 ({formatPercent(3.1, { signed: true })})</li>
          <li>Melhor post: carrossel “5 erros no skincare de verão”</li>
        </ul>
      </PeerAgentMessage>
      <PeerAgentMessage
        kind="routine"
        lead="Rotina diária · 23:00"
        agent={{ label: "Backup de mídia", hue: "marte" }}
      />
    </div>
  )
}
