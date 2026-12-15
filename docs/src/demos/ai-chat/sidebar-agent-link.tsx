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
    id: "verba",
    name: "Controle de verba",
    hue: "nebulosa",
    status: "waiting",
    lastMessage: `Com o custo por compra em ${formatCurrency(18.4)} nos últimos 7 dias, dá para subir a verba da campanha Natal 2026 sem perder eficiência.`,
  },
  {
    id: "midia",
    name: "Mídia paga",
    hue: "mare",
    status: "working",
    lastMessage: "Estou comparando os 6 criativos do Kit Natal no Meta Ads.",
  },
  {
    id: "pauta",
    name: "Pesquisa de pauta",
    hue: "saturno",
    status: "unread",
    lastMessage:
      "Encontrei 5 pautas para esta semana. A mais forte: presente de última hora.",
  },
  {
    id: "revisor",
    name: "Revisor de textos",
    hue: "aurora",
    status: "idle",
    lastMessage:
      "Troquei “à partir” por “a partir” e tirei uma hashtag repetida da legenda do carrossel.",
  },
  {
    id: "exportacao",
    name: "Exportação de dados",
    hue: "marte",
    status: "failed",
    lastMessage:
      "A exportação parou no Google Ads: o acesso expirou. O que já li do Meta Ads está guardado.",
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
      label="Aprovação necessária"
      summary={`Aumento de ${raise}/dia na campanha Natal 2026`}
      defaultOpen={defaultOpen}
    >
      <p className="font-medium">
        Aprovar aumento de {raise}/dia na campanha Natal 2026
      </p>
      <p className="text-xs text-muted-foreground tabular-nums">
        De {formatCurrency(800)} para {formatCurrency(1200)} por dia no Meta Ads
      </p>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="raised" size="sm" onClick={onAnswer}>
          Recusar
        </Button>
        <Button size="sm" onClick={onAnswer}>
          Aprovar
        </Button>
      </div>
    </RequestBanner>
  )
}

export default function SidebarAgentLinkDemo() {
  const [items, setItems] = useState(agents)
  const [opened, setOpened] = useState<{ id: string; landing: ChatLanding }>({
    id: "verba",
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

  // A faixa sai do DOM com o botão que tinha o foco: ele passa para a conversa.
  const answer = () => {
    screen.current?.querySelector<HTMLElement>("[role=log]")?.focus()
    setStatus(agent.id, "idle")
  }

  return (
    <div className="flex h-[400px] w-full max-w-xl overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <nav aria-label="Agentes" className="w-48 shrink-0 bg-sidebar p-1.5">
        <ul className="flex flex-col gap-px">
          {items.map((item) => (
            <li key={item.id}>
              <SidebarAgentItem
                name={item.name}
                hue={item.hue}
                status={item.status}
                current={item.id === agent.id}
                href={`/agentes/${item.id}`}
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
            label={`Conversa com ${agent.name}`}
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
