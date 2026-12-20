import {
  IconLayoutSidebarRight,
  IconPlayerPlayFilled,
  IconRobot,
  IconTerminal2,
} from "@tabler/icons-react"
import { useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { AppShell, AppShellMain } from "@/components/ui/app/app-shell"
import {
  NavRail,
  NavRailContent,
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import { TitleBar } from "@/components/ui/app/title-bar"

const sections = [
  { id: "runs", label: "Runs", icon: <IconPlayerPlayFilled /> },
  { id: "agents", label: "Agents", icon: <IconRobot /> },
  { id: "logs", label: "Logs", icon: <IconTerminal2 /> },
]

export default function AppShellDesktopWindow() {
  const [section, setSection] = useState("runs")

  return (
    <div className="flex h-96 w-full max-w-2xl flex-col overflow-hidden rounded-xl ring-1 ring-border">
      {/* macOS draws its window buttons over the first 80px of the bar. */}
      <TitleBar
        dragRegion
        leadingInset={80}
        className="border-b-0 bg-rail"
        trailing={
          <IconAction
            label="Inspector"
            icon={IconLayoutSidebarRight}
            side="bottom"
          />
        }
      >
        Acme Studio
      </TitleBar>
      <AppShell variant="inset">
        <NavRail className="pt-2">
          <NavRailContent>
            {sections.map(({ id, label, icon }) => (
              <NavRailItem
                key={id}
                icon={icon}
                label={label}
                current={id === section}
                onClick={() => setSection(id)}
              />
            ))}
          </NavRailContent>
        </NavRail>
        {/* The docs page has its own main; in an app, leave out `render`. */}
        <AppShellMain render={<div />}>
          <div className="grid flex-1 place-items-center text-muted-foreground">
            The shell takes the height the title bar leaves.
          </div>
        </AppShellMain>
      </AppShell>
    </div>
  )
}
