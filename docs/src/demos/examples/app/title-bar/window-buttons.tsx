import { IconLayoutSidebar, IconSearch } from "@tabler/icons-react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { TitleBar, type TitleBarProps } from "@/components/ui/app/title-bar"

type Platform = "macos" | "windows"

/* The room each system's window buttons take over a frameless window. */
const insets: Record<
  Platform,
  Pick<TitleBarProps, "leadingInset" | "trailingInset">
> = {
  macos: { leadingInset: 80 },
  windows: { trailingInset: 138 },
}

function WindowBar({ platform }: { platform: Platform }) {
  return (
    <TitleBar
      dragRegion
      {...insets[platform]}
      leading={
        <IconAction label="Sidebar" icon={IconLayoutSidebar} side="bottom" />
      }
      trailing={<IconAction label="Search" icon={IconSearch} side="bottom" />}
    >
      Acme Studio
    </TitleBar>
  )
}

export default function TitleBarWindowButtons() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="overflow-hidden rounded-lg ring-1 ring-border">
        <WindowBar platform="macos" />
      </div>
      <div className="overflow-hidden rounded-lg ring-1 ring-border">
        <WindowBar platform="windows" />
      </div>
    </div>
  )
}
