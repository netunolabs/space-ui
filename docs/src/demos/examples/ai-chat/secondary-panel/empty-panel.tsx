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
            title="Conversation files"
            emptyLabel="No files open yet"
          />
        }
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b pr-3 pl-4">
          <span className="font-medium">Influencer contracts</span>
          <SidePanelToggle label="Conversation files" />
        </div>
        <p className="p-4 text-muted-foreground">
          {open
            ? "The files the agent opens show up beside the conversation."
            : "Open the files with the button in the top corner."}
        </p>
      </SidePanelLayout>
    </div>
  )
}
