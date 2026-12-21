import {
  IconAddressBook,
  IconCircleFilled,
  IconInbox,
  IconMessageCircleFilled,
} from "@tabler/icons-react"
import { useState } from "react"

import { AppShell, AppShellMain } from "@/components/ui/app/app-shell"
import {
  NavRail,
  NavRailContent,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"

const conversations = [
  { id: "launch", title: "Spring launch plan" },
  { id: "budget", title: "Ads budget for May" },
  { id: "copy", title: "Landing page copy review with the marketing team" },
]

export default function AppShellPageMenu() {
  const [currentId, setCurrentId] = useState("budget")
  const current = conversations.find(({ id }) => id === currentId)

  return (
    <div className="@container h-96 w-full max-w-2xl overflow-hidden rounded-xl ring-1 ring-border">
      <AppShell>
        <NavRail>
          <NavRailHeader>
            <IconCircleFilled aria-hidden="true" className="size-4" />
            <span className="sr-only">Acme Studio</span>
          </NavRailHeader>
          <NavRailContent>
            <NavRailItem href="#inbox" icon={<IconInbox />} label="Inbox" />
            <NavRailItem
              href="#conversations"
              icon={<IconMessageCircleFilled />}
              label="Conversations"
              current
            />
            <NavRailItem
              href="#contacts"
              icon={<IconAddressBook />}
              label="Contacts"
            />
          </NavRailContent>
        </NavRail>
        {/* The docs page has its own main; in an app, leave out `render`. */}
        <AppShellMain render={<div />}>
          <Sidebar
            variant="page"
            className="w-56 @max-md:w-auto @max-md:flex-1 @max-md:border-e-0"
          >
            <SidebarHeader>
              <SidebarTitle>Conversations</SidebarTitle>
            </SidebarHeader>
            <SidebarContent>
              {conversations.map((conversation) => (
                <SidebarItem
                  key={conversation.id}
                  href={`#${conversation.id}`}
                  label={conversation.title}
                  current={conversation.id === currentId}
                  onClick={(event) => {
                    event.preventDefault()
                    setCurrentId(conversation.id)
                  }}
                />
              ))}
            </SidebarContent>
          </Sidebar>
          <div className="flex min-w-0 flex-1 flex-col @max-md:hidden">
            <div className="flex h-11 shrink-0 items-center border-b px-4 font-medium">
              <span className="truncate">{current?.title}</span>
            </div>
            <p className="p-4 text-muted-foreground">
              The conversation opens here, beside the page's own menu.
            </p>
          </div>
        </AppShellMain>
      </AppShell>
    </div>
  )
}
