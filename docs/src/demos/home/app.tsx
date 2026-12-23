import {
  IconBookFilled,
  IconFolderFilled,
  IconHexagonFilled,
  IconHomeFilled,
  IconMessageCircleFilled,
  IconPencil,
  IconSearch,
} from "@tabler/icons-react"
import { type MouseEvent, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  NavRail,
  NavRailContent,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import {
  Sidebar,
  SidebarAction,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"

const pages = [
  { name: "Home", icon: <IconHomeFilled /> },
  { name: "Chats", icon: <IconMessageCircleFilled /> },
  { name: "Files", icon: <IconFolderFilled /> },
  { name: "Knowledge", icon: <IconBookFilled /> },
]

const chats = [
  { name: "Research agent", hue: "uranus", about: "9 of 14 interviews read." },
  { name: "Release notes", hue: "nebula", about: "The notes need your OK." },
  { name: "Billing assistant", hue: "aurora", about: "Two invoices paid." },
] as const

export default function AppPreview() {
  const [page, setPage] = useState("Chats")
  const [chat, setChat] = useState<(typeof chats)[number]>(chats[0])
  const pick = (run: () => void) => (event: MouseEvent) => {
    event.preventDefault()
    run()
  }
  return (
    <div className="flex h-[17.5rem] overflow-hidden text-sm">
      <NavRail aria-label="Example app">
        <NavRailHeader>
          <IconHexagonFilled aria-hidden="true" className="size-4.5" />
        </NavRailHeader>
        <NavRailContent>
          {pages.map(({ name, icon }) => (
            <NavRailItem
              key={name}
              href={`#${name.toLowerCase()}`}
              icon={icon}
              label={name}
              current={name === page}
              onClick={pick(() => setPage(name))}
            />
          ))}
        </NavRailContent>
      </NavRail>
      <Sidebar variant="page" className="@max-lg:flex-1 @max-lg:border-e-0">
        <SidebarHeader>
          <SidebarTitle>{page}</SidebarTitle>
        </SidebarHeader>
        <SidebarContent>
          <SidebarAction icon={<IconSearch />} label="Search" />
          <SidebarAction icon={<IconPencil />} label="New chat" />
          <SidebarGroup label="Agents">
            {chats.map((one) => (
              <SidebarItem
                key={one.name}
                href={`#${one.name}`}
                icon={<AgentAvatar hue={one.hue} size={16} />}
                label={one.name}
                current={one === chat}
                onClick={pick(() => setChat(one))}
              />
            ))}
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div className="min-w-0 flex-1 @max-lg:hidden">
        <p className="flex h-11 items-center gap-2 border-b px-4 font-medium">
          <AgentAvatar hue={chat.hue} size={20} />
          <span className="truncate">{chat.name}</span>
        </p>
        <p className="p-4 text-muted-foreground">{chat.about}</p>
      </div>
    </div>
  )
}
