import { AgentHandoff } from "@/components/ui/ai-chat/agent-delegation"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"

const community = { name: "Community manager", hue: "netuno" } as const
const paidMedia = { name: "Mídia paga", hue: "mare" } as const

const boost = [
  { label: "Post", value: "Carrossel Kit Natal" },
  { label: "Público", value: "mulheres de 25 a 44 anos em SP e RJ" },
  { label: "Verba", value: "R$ 50,00 por dia, por 7 dias" },
  { label: "Objetivo", value: "salvamentos" },
]

export default function AgentDelegationHandoff() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <AgentHandoff
        from={community}
        to={paidMedia}
        reason="impulsionar o carrossel do Kit Natal"
        details={boost}
      />
      <AgentMessage agentName={paidMedia.name} hue={paidMedia.hue} showSpeaker>
        <p>
          Impulsionamento no ar até 21 de dezembro. Em 48 h eu confiro o custo
          por salvamento e aviso se valer subir a verba.
        </p>
      </AgentMessage>
      <AgentHandoff
        from={paidMedia}
        to={community}
        kind="return"
        reason="o carrossel está impulsionado"
      />
    </div>
  )
}
