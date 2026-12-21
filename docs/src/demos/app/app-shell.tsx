import {
  IconFolderFilled,
  IconHexagonFilled,
  IconHomeFilled,
  IconMessageCircleFilled,
  IconSettingsFilled,
} from "@tabler/icons-react"

import { AppShell, AppShellMain } from "@/components/ui/app/app-shell"
import {
  NavRail,
  NavRailContent,
  NavRailFooter,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"

export default function AppShellDemo() {
  return (
    <div className="h-80 w-full max-w-xl overflow-hidden rounded-xl ring-1 ring-border">
      <AppShell>
        <NavRail>
          <NavRailHeader>
            <IconHexagonFilled aria-hidden="true" className="size-4.5" />
            <span className="sr-only">Northwind</span>
          </NavRailHeader>
          <NavRailContent>
            <NavRailItem href="#home" icon={<IconHomeFilled />} label="Home" />
            <NavRailItem
              href="#conversations"
              icon={<IconMessageCircleFilled />}
              label="Conversations"
              current
            />
            <NavRailItem
              href="#files"
              icon={<IconFolderFilled />}
              label="Files"
            />
          </NavRailContent>
          <NavRailFooter>
            <NavRailItem
              href="#settings"
              icon={<IconSettingsFilled />}
              label="Settings"
            />
          </NavRailFooter>
        </NavRail>
        {/* The docs page has its own main; in an app, leave out `render`. */}
        <AppShellMain render={<div />}>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-11 shrink-0 items-center border-b px-4 font-medium">
              Conversations
            </div>
            <p className="p-4 text-muted-foreground">
              Pick a conversation to read it here.
            </p>
          </div>
        </AppShellMain>
      </AppShell>
    </div>
  )
}
