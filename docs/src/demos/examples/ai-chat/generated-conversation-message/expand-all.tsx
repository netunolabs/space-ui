import { useState } from "react"

import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"
import { Button } from "@/components/ui/button"

const writer = { label: "Redator", hue: "aurora", href: "#redator" } as const

const exchange = [
  {
    id: "pedido",
    kind: "sent",
    text: "Preciso de um título para o e-mail de Ano Novo, com até 40 caracteres.",
  },
  {
    id: "resposta",
    kind: "received",
    text: "Três opções: “Seu 2027 começa com 20% off”, “Brinde de Ano Novo para você” e “Ano novo, pele nova”.",
  },
  {
    id: "escolha",
    kind: "sent",
    text: "Vou com a primeira. Pode adaptar para o push também?",
  },
] as const

export default function GeneratedConversationMessageExpandAll() {
  const [openIds, setOpenIds] = useState<string[]>([])
  const allOpen = openIds.length === exchange.length

  const toggle = (id: string, open: boolean) =>
    setOpenIds((current) =>
      open ? [...current, id] : current.filter((item) => item !== id),
    )

  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <Button
        size="compact"
        variant="quiet"
        className="mb-1 self-end"
        onClick={() => setOpenIds(allOpen ? [] : exchange.map(({ id }) => id))}
      >
        {allOpen ? "Recolher todas" : "Abrir todas"}
      </Button>
      {exchange.map(({ id, kind, text }) => (
        <PeerAgentMessage
          key={id}
          kind={kind}
          agent={writer}
          preview={text}
          open={openIds.includes(id)}
          onOpenChange={(open) => toggle(id, open)}
        />
      ))}
    </div>
  )
}
