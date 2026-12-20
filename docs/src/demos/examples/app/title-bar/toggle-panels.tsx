import { IconLayoutSidebar, IconLayoutSidebarRight } from "@tabler/icons-react"
import { useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { TitleBar } from "@/components/ui/app/title-bar"

export default function TitleBarTogglePanels() {
  const [sidebar, setSidebar] = useState(true)
  const [inspector, setInspector] = useState(false)

  return (
    <div className="flex h-72 w-full max-w-xl flex-col overflow-hidden rounded-xl text-xs text-muted-foreground ring-1 ring-border">
      <TitleBar
        dragRegion
        leading={
          <IconAction
            label="Sidebar"
            icon={IconLayoutSidebar}
            side="bottom"
            pressed={sidebar}
            onPressedChange={setSidebar}
          />
        }
        trailing={
          <IconAction
            label="Inspector"
            icon={IconLayoutSidebarRight}
            side="bottom"
            pressed={inspector}
            onPressedChange={setInspector}
          />
        }
      >
        Run 42
        <span className="text-faint-foreground"> · Northwind</span>
      </TitleBar>
      <div className="flex min-h-0 flex-1">
        {sidebar && <div className="w-40 border-r bg-sidebar p-3">Runs</div>}
        <div className="flex-1 bg-background p-3">The run's conversation</div>
        {inspector && (
          <div className="w-44 border-l bg-sidebar p-3">Events and timings</div>
        )}
      </div>
    </div>
  )
}
