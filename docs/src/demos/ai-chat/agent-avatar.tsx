import {
  AgentAvatar,
  type AgentHue,
  agentHueStyle,
} from "@/components/ui/ai-chat/agent-avatar"
import type { StatusTone } from "@/components/ui/ai-chat/status-dot"

type Agent = {
  hue: AgentHue
  name: string
  activity: string
  status: StatusTone
  working?: boolean
}

const agents: Agent[] = [
  {
    hue: "mare",
    name: "Mídia paga",
    activity: "Lendo as campanhas do Kit Natal",
    status: "info",
    working: true,
  },
  {
    hue: "netuno",
    name: "Community manager",
    activity: "Espera a sua aprovação",
    status: "warning",
  },
  {
    hue: "aurora",
    name: "Revisor de textos",
    activity: "Revisou 3 legendas",
    status: "success",
  },
]

export default function AgentAvatarDemo() {
  return (
    <ul className="grid w-full max-w-sm gap-1 text-sm">
      {agents.map((agent) => (
        <li
          key={agent.hue}
          style={agentHueStyle(agent.hue)}
          className={
            agent.working
              ? "flex items-center gap-2.5 rounded-lg bg-(--agent)/12 px-3 py-2 shadow-[inset_2px_0_0_var(--agent)]"
              : "flex items-center gap-2.5 px-3 py-2"
          }
        >
          <AgentAvatar
            hue={agent.hue}
            size={24}
            status={agent.status}
            pulse={agent.working}
          />
          <span className="min-w-0">
            <span className="block font-medium">{agent.name}</span>
            <span className="block truncate text-[13px] text-muted-foreground">
              {agent.activity}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
