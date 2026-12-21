import {
  IconChecklist,
  IconHelp,
  IconHome,
  IconInbox,
  IconLogout,
  IconPlus,
  IconSettings,
} from "@tabler/icons-react"
import { useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
} from "@/components/ui/app/account-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from "@/components/ui/app/sidebar"
import { WorkspaceSwitcher } from "@/components/ui/app/workspace-switcher"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

const workspaces = [
  { id: "northwind", label: "Northwind", description: "Team plan" },
  { id: "acme", label: "Acme Studio", description: "Free plan" },
]

const person = { name: "Maya Chen", email: "maya@example.com" }

export default function SidebarMainMenu() {
  const [workspace, setWorkspace] = useState("northwind")

  return (
    <div className="flex h-[440px] w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <Sidebar aria-label="Main">
        <SidebarHeader>
          <WorkspaceSwitcher
            variant="ghost"
            items={workspaces}
            value={workspace}
            onValueChange={setWorkspace}
            actions={
              <MenuItem>
                <IconPlus aria-hidden="true" />
                Create workspace
              </MenuItem>
            }
          />
        </SidebarHeader>
        <SidebarContent>
          <SidebarItem href="#home" icon={<IconHome />} label="Home" current />
          <SidebarItem
            href="#inbox"
            icon={<IconInbox />}
            label="Inbox"
            end="12"
          />
          <SidebarItem
            href="#tasks"
            icon={<IconChecklist />}
            label="My tasks"
            end="4"
          />
          <SidebarGroup label="Agents">
            <SidebarItem
              href="#agents/research"
              icon={<AgentAvatar hue="uranus" size={16} />}
              label="Research agent"
              unread
              unreadLabel="new results"
            />
            <SidebarItem
              href="#agents/support"
              icon={<AgentAvatar hue="tide" size={16} />}
              label="Support desk"
            />
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem
            href="#settings"
            icon={<IconSettings />}
            label="Settings"
          />
          <AccountMenu>
            <AccountMenuTrigger variant="row" {...person} />
            <AccountMenuContent side="top" align="start" sideOffset={6}>
              <AccountMenuHeader {...person} />
              <MenuSeparator />
              <MenuItem>
                <IconHelp aria-hidden="true" />
                Help
              </MenuItem>
              <MenuItem>
                <IconLogout aria-hidden="true" />
                Sign out
              </MenuItem>
            </AccountMenuContent>
          </AccountMenu>
        </SidebarFooter>
      </Sidebar>
      <div className="min-w-0 flex-1" />
    </div>
  )
}
