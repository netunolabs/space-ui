import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const forX =
  "Ainda sem presente? O Kit Natal Lumi tem sérum, hidratante e uma necessaire bordada, tudo numa caixa pronta para presentear. Chega em até 2 dias úteis nas capitais, com frete grátis acima de R$ 150 até 20/12, e as primeiras 500 compras levam um mini protetor labial de brinde. #presentedenatal #skincare #kitnatal"

export default function CopyBlockOverLimit() {
  return (
    <AgentMessage agentName="Community manager" className="w-full max-w-xl">
      <p>
        Adaptei a legenda para o X, mas ela passou do limite. Sugiro tirar o
        trecho do brinde:
      </p>
      <CopyBlock
        label="Post para o X"
        text={forX}
        limit={280}
        announcement="Post copiado"
      />
    </AgentMessage>
  )
}
