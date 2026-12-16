import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"

const team = [
  { hue: "tide", name: "Paid media" },
  { hue: "nebula", name: "Budget control" },
  { hue: "mars", name: "Data export" },
] as const

export default function AgentAvatarSizes() {
  return (
    <div className="grid w-full max-w-md gap-5 text-sm">
      <header className="flex items-center gap-3">
        <AgentAvatar hue="uranus" size={32} />
        <div>
          <h4 className="font-medium">Community manager</h4>
          <p className="text-[13px] text-muted-foreground">
            Replies to the @lumicosmetics community
          </p>
        </div>
      </header>
      <ul aria-label="Team" className="grid gap-0.5">
        {team.map((agent) => (
          <li
            key={agent.hue}
            className="flex h-8 items-center gap-2 rounded-md px-2"
          >
            <AgentAvatar hue={agent.hue} size={20} />
            {agent.name}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">
        Community manager handed the Holiday Kit budget to{" "}
        <span className="inline-flex items-center gap-1 align-bottom font-medium text-foreground">
          <AgentAvatar hue="tide" />
          Paid media
        </span>
        .
      </p>
    </div>
  )
}
