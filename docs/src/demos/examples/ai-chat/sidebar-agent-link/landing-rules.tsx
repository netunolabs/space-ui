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
    id: "calendar",
    name: "Editorial calendar",
    hue: "saturn",
    status: "waiting",
  },
  { id: "reports", name: "Reports", hue: "uranus", status: "working" },
  { id: "comments", name: "Comments", hue: "aurora", status: "unread" },
  { id: "support", name: "Instagram support", hue: "mars", status: "failed" },
  { id: "trends", name: "Trends", hue: "tide", status: "idle" },
]

const SAVED_SCROLL_TOP = 480

function whereItOpens({ initialScroll }: ChatLanding) {
  if (typeof initialScroll === "number")
    return `At the saved position (${initialScroll}px)`
  if (initialScroll === "anchor")
    return "At the new messages divider or the error"
  return "At the end of the conversation"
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
      <nav aria-label="Agents" className="rounded-xl bg-sidebar p-1.5">
        <ul className="grid gap-px">
          {team.map((item) => (
            <li key={item.id}>
              <SidebarAgentItem
                name={item.name}
                hue={item.hue}
                status={item.status}
                current={item.id === openId}
                href={`/agents/${item.id}`}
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
          <dt className="text-muted-foreground">State</dt>
          <dd>{sidebarAgentStatusLabel(agent.status)}</dd>
          <dt className="text-muted-foreground">Opens</dt>
          <dd>{whereItOpens(landing)}</dd>
          <dt className="text-muted-foreground">Request</dt>
          <dd>{landing.bannerOpen ? "Banner open" : "Banner collapsed"}</dd>
          <dt className="text-muted-foreground">Dot</dt>
          <dd>{landing.clearsDot ? "Goes away on open" : "Stays"}</dd>
        </dl>
        <label
          htmlFor={savedSwitch}
          className="flex items-center gap-2 text-muted-foreground"
        >
          <Switch id={savedSwitch} checked={saved} onCheckedChange={setSaved} />
          Already scrolled this conversation in this session
        </label>
      </div>
    </div>
  )
}
