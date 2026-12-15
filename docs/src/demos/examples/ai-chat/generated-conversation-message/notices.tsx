import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"

export default function GeneratedConversationMessageNotices() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <PeerAgentMessage
        kind="finished"
        agent={{ label: "Designer", hue: "aurora", href: "#designer" }}
        preview="As 6 artes do carrossel de janeiro estão na pasta da campanha."
      />
      <PeerAgentMessage
        kind="failed"
        agent={{ label: "Agendador", hue: "mare", href: "#agendador" }}
        preview="Não publiquei o Reels das 18h: a conexão com o Instagram expirou."
      >
        <p>
          Não publiquei o Reels das 18h: a conexão com o Instagram expirou às
          17h40.
        </p>
        <p>
          Reconecte a conta em Configurações e eu tento de novo no próximo
          horário livre, às 20h.
        </p>
      </PeerAgentMessage>
      <PeerAgentMessage
        kind="needs-you"
        agent={{ label: "Gestor de anúncios", hue: "netuno", href: "#gestor" }}
        preview="Quer que eu suba o lance do Remarketing de R$ 1,20 para R$ 1,50?"
      />
    </div>
  )
}
