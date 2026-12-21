import { IconArrowLeft, IconSearch } from "@tabler/icons-react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { TitleBar } from "@/components/ui/app/title-bar"

export default function TitleBarDemo() {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl ring-1 ring-border">
      <TitleBar
        dragRegion
        leading={<IconAction label="Back" icon={IconArrowLeft} side="bottom" />}
        trailing={<IconAction label="Search" icon={IconSearch} side="bottom" />}
      >
        Acme Studio
        <span className="text-faint-foreground"> · Northwind</span>
      </TitleBar>
      <div className="h-32 bg-background" />
    </div>
  )
}
