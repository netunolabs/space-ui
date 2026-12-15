import { cn } from "cn"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { StatusDot } from "@/components/ui/ai-chat/status-dot"

const surfaces = [
  {
    token: "--surface-recessed",
    sample: "Cria 3 legendas",
    className: "bg-surface-recessed",
  },
  {
    token: "--surface-raised",
    sample: "Aprovar verba",
    className: "bg-surface-raised shadow-control",
  },
  { token: "--accent", sample: "Copiar", className: "bg-accent" },
  {
    token: "--state-active",
    sample: "Legendas de Natal",
    className: "bg-state-active",
  },
]

function Token({ name }: { name: string }) {
  return (
    <code className="font-mono text-[11px] leading-4 text-muted-foreground">
      {name}
    </code>
  )
}

export default function ChatTokensDemo() {
  return (
    <div className="grid w-full max-w-xl gap-4 rounded-xl bg-background p-4 text-sm ring-1 ring-border">
      <dl className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2.5">
        <dt className="flex items-center gap-2 font-medium text-foreground">
          <AgentAvatar hue="mare" size={16} />
          Mídia paga
        </dt>
        <dd>
          <Token name="--foreground" />
        </dd>
        <dt className="text-muted-foreground">Leu 3 campanhas no Meta Ads</dt>
        <dd>
          <Token name="--muted-foreground" />
        </dd>
        <dt className="text-faint-foreground">Pensou por 4 s</dt>
        <dd>
          <Token name="--faint-foreground" />
        </dd>
        <dt className="flex items-center gap-2 text-status-warning-text">
          <StatusDot tone="warning" />
          Aguardando sua aprovação
        </dt>
        <dd>
          <Token name="--status-warning" />
        </dd>
        <dt>
          <span className="rounded-md bg-status-success/12 px-1.5 py-0.5 font-medium text-status-success-text tabular-nums">
            {formatCurrency(400, { signed: true, cents: false })}/dia
          </span>
        </dt>
        <dd>
          <Token name="--status-success" />
        </dd>
      </dl>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border-subtle pt-4">
        {surfaces.map((surface) => (
          <li key={surface.token} className="grid min-w-0 gap-1">
            <span
              className={cn(
                "truncate rounded-[10px] px-3 py-2.5",
                surface.className,
              )}
            >
              {surface.sample}
            </span>
            <Token name={surface.token} />
          </li>
        ))}
      </ul>
    </div>
  )
}
