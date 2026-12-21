import { IconHome, IconInbox, IconSettings } from "@tabler/icons-react"
import { useState } from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarItem,
} from "@/components/ui/app/sidebar"
import { WorkspaceSwitcher } from "@/components/ui/app/workspace-switcher"
import { MenuItem } from "@/components/ui/menu"

const teams = [
  { id: "acme", label: "Acme Studio", end: "Admin" },
  { id: "initech", label: "Initech", end: "Member" },
  { id: "umbrella", label: "Umbrella Labs", end: "Guest" },
]

export default function WorkspaceSwitcherSidebarHeader() {
  const [team, setTeam] = useState("acme")

  return (
    <Sidebar
      aria-label="Main"
      className="h-72 overflow-hidden rounded-xl border"
    >
      <SidebarHeader>
        <WorkspaceSwitcher
          variant="ghost"
          items={teams}
          value={team}
          onValueChange={setTeam}
          actions={
            <MenuItem>
              <IconSettings aria-hidden="true" />
              Workspace settings
            </MenuItem>
          }
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarItem label="Home" icon={<IconHome />} current />
        <SidebarItem label="Inbox" icon={<IconInbox />} end="4" />
      </SidebarContent>
    </Sidebar>
  )
}
