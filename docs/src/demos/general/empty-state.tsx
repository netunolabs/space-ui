import { IconMessages } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"

export default function EmptyStateDemo() {
  return (
    <EmptyState
      icon={<IconMessages stroke={1.5} />}
      title="No conversations yet"
      description="Talk to a teammate or to an agent, and the conversation stays here."
    >
      <Button size="sm">New conversation</Button>
    </EmptyState>
  )
}
