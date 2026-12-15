import { IconBrandInstagram, IconChartBar } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "@/components/ui/ai-chat/citations"
import { Button } from "@/components/ui/button"

const accountSources: CitationSource[] = [
  {
    kind: "internal",
    site: "Instagram Insights",
    origin: "Instagram Insights · @lumicosmeticos",
    title: "Salvamentos por formato em novembro",
    summary: "Reels e carrosséis · salvamentos",
    date: "2026-12-01",
    icon: IconBrandInstagram,
    excerpt: (
      <>
        Reels: <mark>média de 1.940 salvamentos</mark>. Carrosséis: média de
        610.
      </>
    ),
  },
  {
    kind: "internal",
    site: "Google Analytics",
    origin: "Google Analytics · Loja Lumi",
    title: "Receita com origem no Instagram",
    date: "2026-12-01",
    icon: IconChartBar,
    excerpt: (
      <>
        Novembro: <mark>R$ 48.300,00</mark> em 412 pedidos vindos do Instagram.
      </>
    ),
  },
]

type Opened = { source: CitationSource; number: number }

export default function SourceCitationsAccountData() {
  const [opened, setOpened] = useState<Opened | null>(null)
  const panel = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (opened) panel.current?.focus()
  }, [opened])

  const open = (source: CitationSource, number: number) => {
    if (document.activeElement instanceof HTMLElement)
      opener.current = document.activeElement
    setOpened({ source, number })
  }

  const close = () => {
    setOpened(null)
    if (opener.current?.isConnected) opener.current.focus()
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Citations sources={accountSources} onOpenSource={open}>
        <AgentMessage
          agentName="Analista de dados"
          sources={<CitationList defaultOpen className="m-0" />}
        >
          <p>
            Em novembro, os Reels tiveram em média o triplo de salvamentos dos
            carrosséis
            <CitationMarker number={1} />, e o Instagram trouxe R$ 48.300,00 em
            vendas para a loja
            <CitationMarker number={2} />.
          </p>
        </AgentMessage>
      </Citations>
      {opened && (
        <aside
          ref={panel}
          tabIndex={-1}
          aria-label="Painel da fonte"
          className="flex items-start gap-3 rounded-xl border border-border p-3 text-sm outline-none"
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">
              Fonte {opened.number} · {opened.source.origin}
            </p>
            <p className="font-medium">{opened.source.title}</p>
          </div>
          <Button size="compact" variant="quiet" onClick={close}>
            Fechar
          </Button>
        </aside>
      )}
    </div>
  )
}
