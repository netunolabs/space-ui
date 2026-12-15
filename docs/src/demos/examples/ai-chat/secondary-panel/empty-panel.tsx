import { useState } from "react"

import {
  SidePanel,
  SidePanelLayout,
  SidePanelToggle,
} from "@/components/ui/ai-chat/side-panel"

export default function SecondaryPanelEmpty() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-64 w-full overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        open={open}
        onOpenChange={setOpen}
        panel={
          <SidePanel
            title="Arquivos da conversa"
            emptyLabel="Nenhum arquivo aberto ainda"
          />
        }
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b pr-3 pl-4">
          <span className="font-medium">Contratos com influenciadores</span>
          <SidePanelToggle label="Arquivos da conversa" />
        </div>
        <p className="p-4 text-muted-foreground">
          {open
            ? "Os arquivos que o agente abrir aparecem ao lado."
            : "Abra os arquivos pelo botão no canto do topo."}
        </p>
      </SidePanelLayout>
    </div>
  )
}
