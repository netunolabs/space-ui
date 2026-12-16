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
    value: "text",
    label: "Reviewed text",
    icon: IconFileText,
    content: (
      <p className="leading-6">
        Taking care of your skin in summer is simple: sunscreen in the morning,
        moisturizer at night and plenty of water. The Lumi Summer Kit brings all
        three together in a pouch that fits in your bag.
      </p>
    ),
  },
  {
    value: "reading",
    label: "Reading",
    icon: IconChartDots,
    content: (
      <dl className="grid grid-cols-[1fr_auto] gap-y-2">
        <dt className="text-muted-foreground">Long sentences</dt>
        <dd className="tabular-nums">{formatPercent(8)}</dd>
        <dt className="text-muted-foreground">Passive voice</dt>
        <dd className="tabular-nums">{formatPercent(3)}</dd>
        <dt className="text-muted-foreground">Reading time</dt>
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
    <ConversationColumn label="Conversation with Copy editor">
      <AgentMessage agentName="Copy editor">
        <p>
          I reviewed the summer post text: I cut two long sentences and replaced
          the passive voice.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="compact"
            variant="raised"
            onClick={() => openAt("text")}
          >
            View the text
          </Button>
          <Button
            size="compact"
            variant="raised"
            onClick={() => openAt("reading")}
          >
            View the reading stats
          </Button>
        </div>
      </AgentMessage>
    </ConversationColumn>
  )
}

export default function SecondaryPanelOpenATab() {
  const [tab, setTab] = useState("text")

  return (
    <div className="flex h-80 w-full overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        panel={<SidePanel items={items} value={tab} onValueChange={setTab} />}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b pr-3 pl-4">
          <span className="font-medium">Copy editor</span>
          <SidePanelToggle />
        </div>
        <Review onPick={setTab} />
      </SidePanelLayout>
    </div>
  )
}
