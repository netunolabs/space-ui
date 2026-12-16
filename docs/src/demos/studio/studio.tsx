import { cn } from "cn"

import { agents } from "./agents"
import { Conversation } from "./conversation"

type StudioProps = { agentId: string; className?: string }

export function Studio({ agentId, className }: StudioProps) {
  const agent = agents.find(({ id }) => id === agentId) ?? agents[0]
  return (
    <div
      data-demo=""
      className={cn(
        "size-full min-h-0 overflow-hidden bg-background text-sm text-foreground",
        className,
      )}
    >
      <Conversation agent={agent} />
    </div>
  )
}
