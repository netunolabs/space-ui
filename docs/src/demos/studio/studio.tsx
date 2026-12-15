import { IconMenu2 } from "@tabler/icons-react"
import { cn } from "cn"
import { Activity, useState } from "react"

import { SidebarAgentItem } from "@/components/ui/ai-chat/sidebar-agent-item"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { agents } from "./agents"
import { Conversation } from "./conversation"
import { type Studio as StudioState, useStudio } from "./use-studio"

/* Cada conversa já aberta segue montada e escondida: trocar de agente não perde o que a pessoa escolheu nela. */
export function Studio({ className }: { className?: string }) {
  const studio = useStudio()
  const [menu, setMenu] = useState(false)
  const [seen, setSeen] = useState([agents[0].id])
  const { current } = studio
  if (!seen.includes(current.id)) setSeen([...seen, current.id])

  return (
    <div
      data-demo=""
      className={cn(
        "@container flex size-full min-h-0 overflow-hidden bg-background text-sm text-foreground",
        className,
      )}
    >
      <aside className="hidden w-58 shrink-0 border-r bg-sidebar @[768px]:block">
        <AgentList studio={studio} />
      </aside>
      <Dialog open={menu} onOpenChange={(open) => setMenu(open)}>
        <DialogContent
          showCloseButton={false}
          className="inset-y-0 right-auto left-0 m-0 h-dvh max-h-dvh w-64 content-start gap-0 rounded-none border-0 border-r bg-sidebar p-0"
        >
          <DialogTitle className="sr-only">Agentes</DialogTitle>
          <AgentList studio={studio} onOpen={() => setMenu(false)} />
        </DialogContent>
      </Dialog>
      {agents
        .filter((agent) => seen.includes(agent.id))
        .map((agent) => (
          <Activity
            key={agent.id}
            mode={agent === current ? "visible" : "hidden"}
          >
            <div className="flex min-w-0 flex-1">
              <Conversation
                studio={studio}
                agent={agent}
                leading={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Abrir a lista de agentes"
                    className="@[768px]:hidden"
                    onClick={() => setMenu(true)}
                  >
                    <IconMenu2 />
                  </Button>
                }
              />
            </div>
          </Activity>
        ))}
    </div>
  )
}

type AgentListProps = { studio: StudioState; onOpen?: () => void }

function AgentList({ studio, onOpen }: AgentListProps) {
  return (
    <nav aria-label="Agentes" className="flex flex-col p-2">
      <div className="mb-4 flex h-8 items-center gap-2 px-2">
        <img
          src="/scenery/natural-arch.jpg"
          alt=""
          className="size-5 rounded-md object-cover"
        />
        <span className="truncate font-medium">Pousada Maré Alta</span>
      </div>
      <p className="px-2 pb-1 text-xs text-muted-foreground">Agentes</p>
      <ul className="flex flex-col gap-px">
        {agents.map((agent) => (
          <li key={agent.id}>
            <SidebarAgentItem
              name={agent.profile.name}
              hue={agent.profile.hue}
              status={studio.statusOf(agent)}
              current={agent === studio.current}
              href={`#${agent.id}`}
              onClick={(event) => {
                event.preventDefault()
                studio.open(agent)
                onOpen?.()
              }}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
