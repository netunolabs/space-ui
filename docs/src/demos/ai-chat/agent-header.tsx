import { IconBrandGoogle, IconBrandMeta } from "@tabler/icons-react"
import { useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"

const paidMedia: AgentProfile = {
  name: "Mídia paga",
  hue: "mare",
  description:
    "Cuido das suas campanhas no Meta Ads e no Google Ads: leio os números, sugiro verba e público e ajusto anúncios.",
  can: [
    "Ler as métricas das campanhas",
    "Sugerir orçamento e público",
    "Pausar anúncios, com a sua aprovação",
  ],
  cannot: ["Publicar posts orgânicos"],
  accounts: [
    { icon: IconBrandMeta, label: "Lumi Cosméticos" },
    { icon: IconBrandGoogle, label: "example.com" },
  ],
  autonomy: "Pede aprovação antes de publicar ou gastar",
}

export default function AgentHeaderDemo() {
  const [title, setTitle] = useState("Campanha de Natal")

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <AgentHeader
        agent={paidMedia}
        status="working"
        title={title}
        onTitleChange={setTitle}
        onNewConversation={() => setTitle("Nova conversa")}
        defaultFavorite={false}
        folded={false}
        className="border-b-0"
      />
    </div>
  )
}
