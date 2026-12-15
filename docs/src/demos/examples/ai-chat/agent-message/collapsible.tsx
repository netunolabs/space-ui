import { AgentMessage } from "@/components/ui/ai-chat/agent-message"

const weeks = [
  {
    title: "1 a 7 de novembro",
    text: "O alcance ficou estável, e os Reels de rotina de skincare seguraram a média de salvamentos. O post do sérum novo teve o melhor CTR do mês.",
  },
  {
    title: "8 a 14 de novembro",
    text: "Os comentários pedindo o preço do Kit Natal triplicaram. Respondi 212 deles e encaminhei 9 dúvidas de troca para o atendimento.",
  },
  {
    title: "15 a 21 de novembro",
    text: "A semana da Black Friday puxou o investimento para cima. O custo por compra subiu 12%, mas o ticket médio compensou.",
  },
  {
    title: "22 a 30 de novembro",
    text: "Com o frete grátis, o remarketing de carrinho vendeu mais que o alcance amplo pela primeira vez. Vale manter a verba nele em dezembro.",
  },
]

const plans = [
  "Manter 60% da verba no remarketing de carrinho até o dia 24.",
  "Gravar três Reels de presentes com o Kit Natal, um por semana.",
  "Responder os comentários de preço em até uma hora, com o link da loja.",
  "Pausar o alcance amplo entre o Natal e o Ano-Novo.",
]

export default function AgentMessageCollapsible() {
  return (
    <AgentMessage
      agentName="Community manager"
      collapsible
      className="w-full max-w-xl"
    >
      <p>Fechei o relatório de novembro. O resumo de cada semana:</p>
      {weeks.map((week) => (
        <p key={week.title}>
          <strong>{week.title}.</strong> {week.text}
        </p>
      ))}
      <p>
        No total, foram 48 posts, 1,2 mil comentários respondidos e R$ 8.420 em
        anúncios. Para dezembro, proponho:
      </p>
      <ul>
        {plans.map((plan) => (
          <li key={plan}>{plan}</li>
        ))}
      </ul>
    </AgentMessage>
  )
}
