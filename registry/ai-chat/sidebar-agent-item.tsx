"use client"

import { cn } from "cn"
import * as React from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import type { InitialScroll } from "./conversation-column"
import { StatusDot, type StatusTone } from "./status-dot"

/* Âmbar espera aprovação, azul trabalha, verde tem novidade, vermelho falhou. */
type SidebarAgentStatus = "idle" | "waiting" | "working" | "unread" | "failed"

const dots: Record<SidebarAgentStatus, { tone?: StatusTone; label: string }> = {
  idle: { label: "Nada novo" },
  waiting: { tone: "warning", label: "Aguardando sua aprovação" },
  working: { tone: "info", label: "Trabalhando agora" },
  unread: { tone: "success", label: "Tem novidade para ver" },
  failed: { tone: "danger", label: "Falhou e precisa de atenção" },
}

type ChatLanding = {
  /** Vai direto no `initialScroll` da `ConversationColumn`. */
  initialScroll: InitialScroll
  /** A faixa do pedido abre expandida acima do composer. */
  bannerOpen: boolean
  /** O ponto some assim que a conversa aparece: o estado do agente vira `idle`. */
  clearsDot: boolean
}

/* `anchor` pousa no divisor de novas (verde) ou no erro (vermelho), marcados com o
   `CONVERSATION_ANCHOR` do divisor. Âmbar, azul e sem ponto abrem no fim. */
const landings: Record<SidebarAgentStatus, ChatLanding> = {
  idle: { initialScroll: "end", bannerOpen: false, clearsDot: false },
  waiting: { initialScroll: "end", bannerOpen: true, clearsDot: false },
  working: { initialScroll: "end", bannerOpen: false, clearsDot: false },
  unread: { initialScroll: "anchor", bannerOpen: false, clearsDot: true },
  failed: { initialScroll: "anchor", bannerOpen: false, clearsDot: false },
}

/* Onde a conversa abre pela cor do ponto. Uma posição guardada na sessão ganha da regra. */
function chatLanding(
  status: SidebarAgentStatus,
  savedScrollTop?: number,
): ChatLanding {
  const landing = landings[status]
  return savedScrollTop === undefined
    ? landing
    : { ...landing, initialScroll: savedScrollTop }
}

function sidebarAgentStatusLabel(status: SidebarAgentStatus) {
  return dots[status].label
}

type SidebarAgentItemProps = Omit<
  React.ComponentProps<typeof TooltipTrigger>,
  "children" | "render"
> & {
  name: string
  hue?: AgentHue
  status?: SidebarAgentStatus
  /** Troca o texto do tooltip e da descrição, como "Aguardando sua resposta" para uma pergunta. */
  statusLabel?: string
  /** A conversa deste agente está aberta: a linha fica marcada e o ponto verde não aparece. */
  current?: boolean
  /** Obrigatório: sem ele o `<a>` sai do Tab e perde o papel de link. */
  href: string
  /** Outro elemento no lugar do `<a>`, como o link do roteador do app; recebe o `href` e o `data-slot`. */
  render?: React.ReactElement<{ href?: string; "data-slot"?: string }>
}

/* O tooltip descreve o link com o estado ("Aguardando sua aprovação"): o ponto é só cor. */
function SidebarAgentItem({
  name,
  hue,
  status = "idle",
  statusLabel,
  current = false,
  href,
  render,
  className,
  ...props
}: SidebarAgentItemProps) {
  const shown = current && status === "unread" ? "idle" : status
  const { tone } = dots[shown]
  const label = statusLabel ?? sidebarAgentStatusLabel(shown)
  const link = render ? (
    React.cloneElement(render, { href, "data-slot": "sidebar-agent-item" })
  ) : (
    // biome-ignore lint/a11y/useAnchorContent: o TooltipTrigger põe o avatar e o nome dentro do <a>
    <a href={href} data-slot="sidebar-agent-item" />
  )
  return (
    <Tooltip delay={400} type="description">
      <TooltipTrigger
        render={link}
        aria-current={current ? "page" : undefined}
        data-status={shown}
        className={cn(
          "flex h-7 w-full min-w-0 cursor-default items-center gap-2 rounded-[9px] pr-2 pl-[8.5px] text-sm font-medium text-foreground no-underline outline-none select-none hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring aria-[current=page]:bg-sidebar-accent",
          className,
        )}
        {...props}
      >
        <AgentAvatar hue={hue} size={14} />
        <span className="min-w-0 truncate">{name}</span>
        {tone && (
          <StatusDot
            tone={tone}
            pulse={shown === "working"}
            className="ml-auto"
          />
        )}
      </TooltipTrigger>
      <TooltipContent side="right" className="px-2 py-1 font-medium">
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export type { ChatLanding, SidebarAgentItemProps, SidebarAgentStatus }
export { chatLanding, SidebarAgentItem, sidebarAgentStatusLabel }
