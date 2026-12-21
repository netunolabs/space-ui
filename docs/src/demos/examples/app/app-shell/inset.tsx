import {
  IconFolder,
  IconHome,
  IconMessageCircle,
  IconSettings,
} from "@tabler/icons-react"

import { AppShell, AppShellMain } from "@/components/ui/app/app-shell"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"

export default function AppShellInset() {
  return (
    <div className="@container h-80 w-full max-w-xl overflow-hidden rounded-xl ring-1 ring-border">
      <AppShell variant="inset" className="bg-sidebar">
        <Sidebar aria-label="Main" className="w-48 @max-md:w-36">
          <SidebarHeader>
            <SidebarTitle>Northwind</SidebarTitle>
          </SidebarHeader>
          <SidebarContent>
            <SidebarItem
              href="#home"
              icon={<IconHome />}
              label="Home"
              current
            />
            <SidebarItem
              href="#conversations"
              icon={<IconMessageCircle />}
              label="Conversations"
              end={3}
            />
            <SidebarItem href="#files" icon={<IconFolder />} label="Files" />
          </SidebarContent>
          <SidebarFooter>
            <SidebarItem
              href="#settings"
              icon={<IconSettings />}
              label="Settings"
            />
          </SidebarFooter>
        </Sidebar>
        {/* The docs page has its own main; in an app, leave out `render`. */}
        <AppShellMain render={<div />}>
          <section className="flex-1 overflow-y-auto p-6 @max-md:p-4">
            <h2 className="text-base font-medium">Good morning, Maya</h2>
            <p className="mt-1 text-muted-foreground">
              Three conversations are waiting for your reply.
            </p>
          </section>
        </AppShellMain>
      </AppShell>
    </div>
  )
}
