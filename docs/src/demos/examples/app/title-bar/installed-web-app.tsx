import { IconSearch } from "@tabler/icons-react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { TitleBar } from "@/components/ui/app/title-bar"

/* With Window Controls Overlay, the browser gives the free strip of the title bar as `env()`; in a tab, the fallbacks apply. */
const start = "env(titlebar-area-x, 0px)"
const end =
  "calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw))"

export default function TitleBarInstalledWebApp() {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-lg ring-1 ring-border">
      <TitleBar
        dragRegion
        leadingInset={start}
        trailingInset={end}
        style={{ height: "env(titlebar-area-height, 40px)" }}
        trailing={<IconAction label="Search" icon={IconSearch} side="bottom" />}
      >
        Acme Studio
      </TitleBar>
    </div>
  )
}
