import { IconChartDots, IconFileText } from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatPercent } from "@/components/ui/ai-chat/chat-format"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  SidePanel,
  type SidePanelItem,
  SidePanelLayout,
  SidePanelToggle,
  useSidePanel,
} from "@/components/ui/ai-chat/side-panel"
import { Button } from "@/components/ui/button"

const items: SidePanelItem[] = [
  {
    value: "texto",
    label: "Texto revisado",
    icon: IconFileText,
    content: (
      <p className="leading-6">
        Cuidar da pele no verão é simples: protetor de manhã, hidratante à noite
        e muita água. O Kit Verão Lumi junta os três numa nécessaire que cabe na
        bolsa.
      </p>
    ),
  },
  {
    value: "leitura",
    label: "Leitura",
    icon: IconChartDots,
    content: (
      <dl className="grid grid-cols-[1fr_auto] gap-y-2">
        <dt className="text-muted-foreground">Frases longas</dt>
        <dd className="tabular-nums">{formatPercent(8)}</dd>
        <dt className="text-muted-foreground">Voz passiva</dt>
        <dd className="tabular-nums">{formatPercent(3)}</dd>
        <dt className="text-muted-foreground">Tempo de leitura</dt>
        <dd className="tabular-nums">20 s</dd>
      </dl>
    ),
  },
]

function Review({ onPick }: { onPick: (tab: string) => void }) {
  const { show } = useSidePanel()
  const openAt = (tab: string) => {
    onPick(tab)
    show()
  }
  return (
    <ConversationColumn label="Conversa com Revisor de textos">
      <AgentMessage agentName="Revisor de textos">
        <p>
          Revisei o texto do post de verão: cortei duas frases longas e troquei
          a voz passiva.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="compact"
            variant="raised"
            onClick={() => openAt("texto")}
          >
            Ver o texto
          </Button>
          <Button
            size="compact"
            variant="raised"
            onClick={() => openAt("leitura")}
          >
            Ver a leitura
          </Button>
        </div>
      </AgentMessage>
    </ConversationColumn>
  )
}

export default function SecondaryPanelOpenATab() {
  const [tab, setTab] = useState("texto")

  return (
    <div className="flex h-80 w-full overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        panel={<SidePanel items={items} value={tab} onValueChange={setTab} />}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b pr-3 pl-4">
          <span className="font-medium">Revisor de textos</span>
          <SidePanelToggle />
        </div>
        <Review onPick={setTab} />
      </SidePanelLayout>
    </div>
  )
}
