import {
  IconChartBar,
  IconCoin,
  IconPencil,
  IconUsers,
} from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  type ConnectedAccount,
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import { Textarea } from "@/components/ui/textarea"

const suggestions: EmptyConversationSuggestion[] = [
  {
    id: "yesterday",
    icon: IconChartBar,
    title: "Como foram os anúncios ontem",
    hint: "Gasto, cliques e custo por compra",
    prompt:
      "Como foram os anúncios ontem? Quero o gasto, os cliques e o custo por compra de cada campanha.",
    requires: "Meta Ads",
  },
  {
    id: "budget",
    icon: IconCoin,
    title: "Redistribuir a verba da semana",
    hint: "Entre as 3 campanhas ativas",
    prompt:
      "Redistribua a verba da semana entre as 3 campanhas ativas, priorizando a de menor custo por compra.",
    requires: "Meta Ads",
  },
  {
    id: "audiences",
    icon: IconUsers,
    title: "Públicos para o Natal",
    hint: "Interesses e semelhantes",
    prompt:
      "Sugira públicos para os anúncios de Natal: interesses e semelhantes de quem já comprou.",
  },
  {
    id: "ad-copy",
    icon: IconPencil,
    title: "Escrever um anúncio",
    hint: "3 títulos e 3 textos",
    prompt: "Escreva um anúncio do Kit Natal com 3 títulos e 3 textos curtos.",
  },
]

const metaAds: ConnectedAccount = {
  label: "Meta Ads da Lumi",
  platform: "Meta Ads",
}

export default function EmptyStateConnectFirst() {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [connecting, setConnecting] = useState(false)
  const [draft, setDraft] = useState("")
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!connecting) return
    const timer = window.setTimeout(() => {
      setAccounts([metaAds])
      setConnecting(false)
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [connecting])

  return (
    <div className="flex w-full max-w-160 rounded-xl bg-background ring-1 ring-border">
      <EmptyConversation
        name="Mídia paga"
        description="Cuida dos anúncios da Lumi no Meta Ads."
        hue="mare"
        suggestions={suggestions}
        accounts={accounts}
        loading={connecting}
        connectHint="Meta Ads ou Google Ads"
        onConnect={() => setConnecting(true)}
        typing={draft.trim() !== ""}
        composer={
          <Textarea
            ref={field}
            aria-label="Mensagem para Mídia paga"
            placeholder="Peça algo à Mídia paga…"
            value={draft}
            onValueChange={setDraft}
          />
        }
        composerRef={field}
        autoFocusComposer={false}
        onSuggestionSelect={(suggestion) => setDraft(suggestion.prompt)}
      />
    </div>
  )
}
