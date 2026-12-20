import { IconMessagePlus, IconSearch } from "@tabler/icons-react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import {
  Sidebar,
  SidebarAction,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"

export default function SidebarDemo() {
  return (
    <div className="flex h-96 w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <Sidebar variant="page">
        <SidebarHeader>
          <SidebarTitle>Conversations</SidebarTitle>
        </SidebarHeader>
        <SidebarContent>
          <SidebarAction
            icon={<IconSearch />}
            label="Search"
            shortcut="mod+k"
          />
          <SidebarAction icon={<IconMessagePlus />} label="New conversation" />
          <SidebarGroup label="Conversations">
            <SidebarItem
              href="#research"
              icon={<AgentAvatar hue="uranus" size={16} />}
              label="Research agent"
              current
            />
            <SidebarItem
              href="#maya"
              icon={<PersonAvatar name="Maya Chen" hue="nebula" size={16} />}
              label="Maya Chen"
              unread
              unreadLabel="2 unread"
            />
            <SidebarItem
              href="#billing"
              icon={<AgentAvatar hue="saturn" size={16} />}
              label="Billing assistant"
            />
            <SidebarItem
              href="#leo"
              icon={<PersonAvatar name="Leo Park" size={16} />}
              label="Leo Park"
            />
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="flex h-11 shrink-0 items-center border-b px-4 font-medium">
          Research agent
        </h2>
        <p className="m-auto text-xs text-muted-foreground">
          The conversation opens here.
        </p>
      </div>
    </div>
  )
}
