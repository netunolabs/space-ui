import { useId, useState } from "react"

import type { AgentHue } from "@/components/ui/ai-chat/agent-avatar"
import {
  type ChatLanding,
  chatLanding,
  SidebarAgentItem,
  type SidebarAgentStatus,
  sidebarAgentStatusLabel,
} from "@/components/ui/ai-chat/sidebar-agent-item"
import { Switch } from "@/components/ui/switch"

const team: {
  id: string
  name: string
  hue: AgentHue
  status: SidebarAgentStatus
}[] = [
  {
    id: "calendario",
    name: "Calendário editorial",
    hue: "saturno",
    status: "waiting",
  },
  { id: "relatorios", name: "Relatórios", hue: "netuno", status: "working" },
  { id: "comentarios", name: "Comentários", hue: "aurora", status: "unread" },
  { id: "sac", name: "SAC do Instagram", hue: "marte", status: "failed" },
  { id: "tendencias", name: "Tendências", hue: "mare", status: "idle" },
]

const SAVED_SCROLL_TOP = 480

function whereItOpens({ initialScroll }: ChatLanding) {
  if (typeof initialScroll === "number")
    return `Na posição guardada (${initialScroll}px)`
  if (initialScroll === "anchor") return "No divisor de novas ou no erro"
  return "No fim da conversa"
}

export default function SidebarAgentLinkLandingRules() {
  const [openId, setOpenId] = useState(team[0].id)
  const [saved, setSaved] = useState(false)
  const savedSwitch = useId()
  const agent = team.find((item) => item.id === openId) ?? team[0]
  const landing = chatLanding(
    agent.status,
    saved ? SAVED_SCROLL_TOP : undefined,
  )

  return (
    <div className="grid w-full max-w-xl gap-4 text-sm sm:grid-cols-[12rem_1fr]">
      <nav aria-label="Agentes" className="rounded-xl bg-sidebar p-1.5">
        <ul className="grid gap-px">
          {team.map((item) => (
            <li key={item.id}>
              <SidebarAgentItem
                name={item.name}
                hue={item.hue}
                status={item.status}
                current={item.id === openId}
                href={`/agentes/${item.id}`}
                onClick={(event) => {
                  const { metaKey, ctrlKey, shiftKey, altKey } = event
                  const newTab = metaKey || ctrlKey || shiftKey || altKey
                  if (newTab || event.button !== 0) return
                  event.preventDefault()
                  setOpenId(item.id)
                }}
              />
            </li>
          ))}
        </ul>
      </nav>
      <div className="grid content-start gap-3">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-muted-foreground">Estado</dt>
          <dd>{sidebarAgentStatusLabel(agent.status)}</dd>
          <dt className="text-muted-foreground">Abre</dt>
          <dd>{whereItOpens(landing)}</dd>
          <dt className="text-muted-foreground">Pedido</dt>
          <dd>{landing.bannerOpen ? "Faixa aberta" : "Faixa recolhida"}</dd>
          <dt className="text-muted-foreground">Ponto</dt>
          <dd>{landing.clearsDot ? "Some ao abrir" : "Continua"}</dd>
        </dl>
        <label
          htmlFor={savedSwitch}
          className="flex items-center gap-2 text-muted-foreground"
        >
          <Switch id={savedSwitch} checked={saved} onCheckedChange={setSaved} />
          Já rolou esta conversa nesta sessão
        </label>
      </div>
    </div>
  )
}
