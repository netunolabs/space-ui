import {
  IconCalendarEventFilled,
  IconFolderFilled,
  IconHelpCircleFilled,
  IconHomeFilled,
  IconTriangleFilled,
} from "@tabler/icons-react"

import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
} from "@/components/ui/app/account-menu"
import {
  NavRail,
  NavRailContent,
  NavRailFooter,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

const me = { name: "Maya Chen", email: "maya@example.com" }

export default function NavRailWithAccount() {
  return (
    <div className="flex h-[360px] w-full max-w-md overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <NavRail>
        <NavRailHeader>
          <IconTriangleFilled aria-hidden="true" className="size-4" />
          <span className="sr-only">Acme Studio</span>
        </NavRailHeader>
        <NavRailContent>
          <NavRailItem
            href="#home"
            icon={<IconHomeFilled />}
            label="Home"
            current
          />
          <NavRailItem
            href="#projects"
            icon={<IconFolderFilled />}
            label="Projects"
          />
          <NavRailItem
            href="#events"
            icon={<IconCalendarEventFilled />}
            label="Events"
          />
        </NavRailContent>
        <NavRailFooter>
          <NavRailItem
            href="https://example.com/help"
            icon={<IconHelpCircleFilled />}
            label="Help center"
          />
          <AccountMenu>
            <AccountMenuTrigger variant="avatar" {...me} />
            <AccountMenuContent>
              <AccountMenuHeader {...me} />
              <MenuSeparator />
              <MenuItem>Settings</MenuItem>
              <MenuItem>Sign out</MenuItem>
            </AccountMenuContent>
          </AccountMenu>
        </NavRailFooter>
      </NavRail>
      <div className="min-w-0 flex-1" />
    </div>
  )
}
