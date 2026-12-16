import { useRef, useState } from "react"

import type { AgentHue } from "@/components/ui/ai-chat/agent-avatar"
import {
  AgentHeader,
  type AgentStatus,
} from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { NewMessagesDivider } from "@/components/ui/ai-chat/new-messages-divider"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  type ChatLanding,
  chatLanding,
  SidebarAgentItem,
  type SidebarAgentStatus,
} from "@/components/ui/ai-chat/sidebar-agent-item"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

type Agent = {
  id: string
  name: string
  hue: AgentHue
  status: SidebarAgentStatus
  lastMessage: string
}

const raise = formatCurrency(400, { cents: false })

const agents: Agent[] = [
  {
    id: "budget",
    name: "Budget control",
    hue: "nebula",
    status: "waiting",
    lastMessage: `With the cost per purchase at ${formatCurrency(18.4)} in the last 7 days, there's room to raise the Holiday 2026 campaign budget without losing efficiency.`,
  },
  {
    id: "media",
    name: "Paid media",
    hue: "tide",
    status: "working",
    lastMessage: "I'm comparing the 6 Holiday Kit creatives on Meta Ads.",
  },
  {
    id: "idea",
    name: "Topic research",
    hue: "saturn",
    status: "unread",
    lastMessage:
      "I found 5 ideas for this week. The strongest: last-minute gifts.",
  },
  {
    id: "editor",
    name: "Copy editor",
    hue: "aurora",
    status: "idle",
    lastMessage:
      "I changed “it's” to “its” and removed a repeated hashtag from the carousel caption.",
  },
  {
    id: "export",
    name: "Data export",
    hue: "mars",
    status: "failed",
    lastMessage:
      "The export stopped at Google Ads: the access expired. What I already read from Meta Ads is saved.",
  },
]

const headerStatus: Record<SidebarAgentStatus, AgentStatus> = {
  idle: "idle",
  unread: "idle",
  waiting: "waiting",
  working: "working",
  failed: "failed",
}

type ApprovalBannerProps = { defaultOpen: boolean; onAnswer: () => void }

function ApprovalBanner({ defaultOpen, onAnswer }: ApprovalBannerProps) {
  return (
    <RequestBanner
      label="Approval needed"
      summary={`${raise}/day increase in the Holiday 2026 campaign`}
      defaultOpen={defaultOpen}
    >
      <p className="font-medium">
        Approve the {raise}/day increase in the Holiday 2026 campaign
      </p>
      <p className="text-xs text-muted-foreground tabular-nums">
        From {formatCurrency(800)} to {formatCurrency(1200)} a day on Meta Ads
      </p>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="raised" size="sm" onClick={onAnswer}>
          Decline
        </Button>
        <Button size="sm" onClick={onAnswer}>
          Approve
        </Button>
      </div>
    </RequestBanner>
  )
}

export default function SidebarAgentLinkDemo() {
  const [items, setItems] = useState(agents)
  const [opened, setOpened] = useState<{ id: string; landing: ChatLanding }>({
    id: "budget",
    landing: chatLanding("waiting"),
  })
  const agent = items.find((item) => item.id === opened.id) ?? items[0]
  const screen = useRef<HTMLDivElement>(null)

  const setStatus = (id: string, status: SidebarAgentStatus) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, status } : item)),
    )

  const open = (target: Agent) => {
    const landing = chatLanding(target.status)
    setOpened({ id: target.id, landing })
    if (landing.clearsDot) setStatus(target.id, "idle")
  }

  // The banner leaves the DOM with the button that had the focus: it moves to the conversation.
  const answer = () => {
    screen.current?.querySelector<HTMLElement>("[role=log]")?.focus()
    setStatus(agent.id, "idle")
  }

  return (
    <div className="flex h-[400px] w-full max-w-xl overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <nav aria-label="Agents" className="w-48 shrink-0 bg-sidebar p-1.5">
        <ul className="flex flex-col gap-px">
          {items.map((item) => (
            <li key={item.id}>
              <SidebarAgentItem
                name={item.name}
                hue={item.hue}
                status={item.status}
                current={item.id === agent.id}
                href={`/agents/${item.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  open(item)
                }}
              />
            </li>
          ))}
        </ul>
      </nav>
      <div ref={screen} className="flex min-w-0 flex-1 border-l">
        <ChatScreen
          key={agent.id}
          pageShortcuts={false}
          header={
            <AgentHeader
              agent={{ name: agent.name, hue: agent.hue }}
              status={headerStatus[agent.status]}
            />
          }
          banner={
            agent.status === "waiting" && (
              <ApprovalBanner
                defaultOpen={opened.landing.bannerOpen}
                onAnswer={answer}
              />
            )
          }
        >
          <ConversationColumn
            label={`Conversation with ${agent.name}`}
            initialScroll={opened.landing.initialScroll}
            working={agent.status === "working"}
          >
            {opened.landing.clearsDot && <NewMessagesDivider anchor />}
            <AgentMessage agentName={agent.name}>
              <p>{agent.lastMessage}</p>
            </AgentMessage>
            {agent.status === "working" && <WorkingIndicator />}
          </ConversationColumn>
        </ChatScreen>
      </div>
    </div>
  )
}
