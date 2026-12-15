import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { LongMessage } from "@/components/ui/ai-chat/long-message"

const directMessage = `Oi, Lumi! Comprei o Kit Natal no dia 2 para dar para a minha sogra.
O pedido chegou ontem, mas a caixa veio amassada num canto.
Os produtos estão inteiros, o sérum e o hidratante estão lacrados.
Só que a necessaire veio com um fio puxado no bordado.
Como é presente, fiquei sem graça de entregar assim.
Vocês conseguem trocar só a necessaire?
Se não der, posso devolver o kit inteiro?
Moro em Curitiba e o Natal é na casa dela, dia 24.
O número do pedido é 48213.
Mandei foto da caixa e do bordado no e-mail também.
Obrigada desde já!`

export default function LongMessageAgentSide() {
  return (
    <AgentMessage agentName="Atendimento" className="w-full max-w-xl">
      <p>Chegou uma mensagem no direct que precisa de você:</p>
      <LongMessage
        lines={5}
        bodyClassName="border-l-2 pl-3 text-sm leading-[22px] whitespace-pre-line text-muted-foreground"
      >
        {directMessage}
      </LongMessage>
      <p>
        Posso oferecer a troca da necessaire com envio expresso até o dia 20?
      </p>
    </AgentMessage>
  )
}
