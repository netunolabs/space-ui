import { IconFileExport, IconLayoutSidebar } from "@tabler/icons-react"
import { useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { MenuItem, MenuItemIcon } from "@/components/ui/menu"

export default function AgentHeaderFoldedMenu() {
  const [panelOpen, setPanelOpen] = useState(false)
  const [lastAction, setLastAction] = useState("none")

  return (
    <div className="grid w-full max-w-sm gap-2">
      <div className="overflow-hidden rounded-xl ring-1 ring-border">
        <AgentHeader
          agent={{ name: "Community manager", hue: "uranus" }}
          defaultTitle="Replies this week"
          folded
          leading={
            <IconAction
              label="Open the agent list"
              icon={IconLayoutSidebar}
              side="bottom"
              onClick={() => setLastAction("opened the agent list")}
            />
          }
          onNewConversation={() => setLastAction("new conversation")}
          onOpenHistory={() => setLastAction("past conversations")}
          panelOpen={panelOpen}
          onPanelOpenChange={setPanelOpen}
          menu={
            <MenuItem
              onSelect={() => setLastAction("exported the conversation")}
            >
              <MenuItemIcon>
                <IconFileExport stroke={1.75} />
              </MenuItemIcon>
              Export conversation
            </MenuItem>
          }
          className="border-b-0"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Panel {panelOpen ? "open" : "closed"} · Last action: {lastAction}
      </p>
    </div>
  )
}
