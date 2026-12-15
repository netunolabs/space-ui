import { IconFileExport, IconLayoutSidebar } from "@tabler/icons-react"
import { useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { MenuItem, MenuItemIcon } from "@/components/ui/menu"

export default function AgentHeaderFoldedMenu() {
  const [panelOpen, setPanelOpen] = useState(false)
  const [lastAction, setLastAction] = useState("nenhuma")

  return (
    <div className="grid w-full max-w-sm gap-2">
      <div className="overflow-hidden rounded-xl ring-1 ring-border">
        <AgentHeader
          agent={{ name: "Community manager", hue: "netuno" }}
          defaultTitle="Respostas da semana"
          folded
          leading={
            <IconAction
              label="Abrir a lista de agentes"
              icon={IconLayoutSidebar}
              side="bottom"
              onClick={() => setLastAction("abriu a lista de agentes")}
            />
          }
          onNewConversation={() => setLastAction("nova conversa")}
          onOpenHistory={() => setLastAction("conversas anteriores")}
          panelOpen={panelOpen}
          onPanelOpenChange={setPanelOpen}
          menu={
            <MenuItem onSelect={() => setLastAction("exportou a conversa")}>
              <MenuItemIcon>
                <IconFileExport stroke={1.75} />
              </MenuItemIcon>
              Exportar conversa
            </MenuItem>
          }
          className="border-b-0"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Painel {panelOpen ? "aberto" : "fechado"} · Última ação: {lastAction}
      </p>
    </div>
  )
}
