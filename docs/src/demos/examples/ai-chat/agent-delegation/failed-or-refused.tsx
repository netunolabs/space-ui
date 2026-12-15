import { AgentDelegation } from "@/components/ui/ai-chat/agent-delegation"

export default function AgentDelegationFailedOrRefused() {
  return (
    <div className="flex w-full max-w-xl flex-col">
      <AgentDelegation
        agent={{ name: "Criativos", hue: "aurora" }}
        task="gerar 3 variações do banner"
        status="failed"
        duration={95}
        reason="O gerador de imagens está fora do ar. Sigo com o banner atual e tento de novo às 15h."
      />
      <AgentDelegation
        agent={{ name: "Controle de verba", hue: "nebulosa" }}
        task="dobrar a verba do Remarketing"
        status="refused"
        duration={6}
        defaultOpen
        answer="Não dobro: com R$ 800/dia a mais, dezembro passa do limite de R$ 30.000,00 no dia 26."
      />
    </div>
  )
}
