import {
  IconAppsFilled,
  IconBookFilled,
  IconFolderFilled,
  IconHelpCircleFilled,
  IconHexagonFilled,
  IconHomeFilled,
  IconMessageCircleFilled,
  IconSettingsFilled,
  IconSitemapFilled,
} from "@tabler/icons-react"

import {
  NavRail,
  NavRailContent,
  NavRailFooter,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"

export default function NavRailDemo() {
  return (
    <div className="flex h-[420px] w-full max-w-md overflow-hidden rounded-xl bg-background ring-1 ring-border">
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
            badge
            badgeLabel="2 unread"
          />
          <NavRailItem
            href="#files"
            icon={<IconFolderFilled />}
            label="Files"
          />
          <NavRailItem
            href="#flows"
            icon={<IconSitemapFilled />}
            label="Flows"
          />
          <NavRailItem href="#apps" icon={<IconAppsFilled />} label="Apps" />
          <NavRailItem
            href="#knowledge"
            icon={<IconBookFilled />}
            label="Knowledge"
          />
        </NavRailContent>
        <NavRailFooter>
          <NavRailItem
            href="#help"
            icon={<IconHelpCircleFilled />}
            label="Help"
          />
          <NavRailItem
            href="#settings"
            icon={<IconSettingsFilled />}
            label="Settings"
          />
        </NavRailFooter>
      </NavRail>
      <div className="min-w-0 flex-1">
        <p className="flex h-11 items-center border-b px-4 text-[13px] font-medium">
          Conversations
        </p>
      </div>
    </div>
  )
}
