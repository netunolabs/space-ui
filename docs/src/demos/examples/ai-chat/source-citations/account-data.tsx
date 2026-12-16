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
    origin: "Instagram Insights · @lumicosmetics",
    title: "Saves by format in November",
    summary: "Reels and carousels · saves",
    date: "2026-12-01",
    icon: IconBrandInstagram,
    excerpt: (
      <>
        Reels: <mark>an average of 1,940 saves</mark>. Carousels: an average of
        610.
      </>
    ),
  },
  {
    kind: "internal",
    site: "Google Analytics",
    origin: "Google Analytics · Lumi Store",
    title: "Revenue from Instagram",
    date: "2026-12-01",
    icon: IconChartBar,
    excerpt: (
      <>
        November: <mark>$48,300.00</mark> from 412 orders that came from
        Instagram.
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
          agentName="Data analyst"
          sources={<CitationList defaultOpen className="m-0" />}
        >
          <p>
            In November, Reels averaged three times as many saves as carousels
            <CitationMarker number={1} />, and Instagram brought the store
            $48,300.00 in sales
            <CitationMarker number={2} />.
          </p>
        </AgentMessage>
      </Citations>
      {opened && (
        <aside
          ref={panel}
          tabIndex={-1}
          aria-label="Source panel"
          className="flex items-start gap-3 rounded-xl border border-border p-3 text-sm outline-none"
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">
              Source {opened.number} · {opened.source.origin}
            </p>
            <p className="font-medium">{opened.source.title}</p>
          </div>
          <Button size="compact" variant="quiet" onClick={close}>
            Close
          </Button>
        </aside>
      )}
    </div>
  )
}
