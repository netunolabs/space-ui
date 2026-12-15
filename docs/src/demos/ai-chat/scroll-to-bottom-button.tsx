import { IconBrain, IconBrandMeta } from "@tabler/icons-react"
import { type UIEvent, useLayoutEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCurrency,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import { ScrollToBottom } from "@/components/ui/ai-chat/scroll-to-bottom"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const atBottom = (node: HTMLElement) =>
  node.scrollHeight - node.scrollTop - node.clientHeight <= 4

export default function ScrollToBottomButtonDemo() {
  const viewport = useRef<HTMLDivElement>(null)
  const [atEnd, setAtEnd] = useState(false)
  const [unseen, setUnseen] = useState(2)

  const onScroll = (event: UIEvent<HTMLElement>) => {
    const end = atBottom(event.currentTarget)
    setAtEnd(end)
    if (end) setUnseen(0)
  }

  // A conversa que cabe sem rolar não dispara scroll: mede uma vez ao montar.
  useLayoutEffect(() => {
    if (viewport.current && atBottom(viewport.current)) {
      setAtEnd(true)
      setUnseen(0)
    }
  }, [])

  const goToEnd = () => {
    const node = viewport.current
    node?.scrollTo({ top: node.scrollHeight, behavior: "smooth" })
    node?.focus({ preventScroll: true })
  }

  return (
    <div className="relative h-64 w-full max-w-xl overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <div
        ref={viewport}
        role="log"
        aria-label="Conversa com Mídia paga"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: o log rola pelo teclado, e o botão devolve o foco a ele
        tabIndex={0}
        onScroll={onScroll}
        className="flex h-full flex-col gap-2 overflow-y-auto p-4 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
      >
        <UserMessage text="Analisa os anúncios de Natal da semana" />
        <WorkRow
          icon={IconBrandMeta}
          verb="Leu"
          object="3 campanhas no Meta Ads"
        />
        <AgentMessage agentName="Mídia paga">
          <p>
            Começando pelo carrossel: é o que mais converte, com custo por
            compra de {formatCurrency(16.2)} e CTR de {formatPercent(2.9)}.
          </p>
          <p>
            O vídeo de 30 s gasta mais e vende menos: CTR de{" "}
            {formatPercent(1.7)} com o mesmo público e a mesma verba.
          </p>
        </AgentMessage>
        <WorkRow icon={IconBrain} verb="Pensou por 5 s" />
        <AgentMessage agentName="Mídia paga">
          <p>
            Resumo: escale o carrossel e pause o vídeo de 30 s. Deixei a
            proposta pronta para você aprovar.
          </p>
        </AgentMessage>
      </div>
      <ScrollToBottom visible={!atEnd} newCount={unseen} onClick={goToEnd} />
    </div>
  )
}
