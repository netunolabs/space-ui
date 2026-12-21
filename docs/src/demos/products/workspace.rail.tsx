import {
  type Icon,
  IconAppsFilled,
  IconBookFilled,
  IconFolderFilled,
  IconHelp,
  IconHomeFilled,
  IconLogout,
  IconMessageCircleFilled,
  IconPlus,
  IconPuzzleFilled,
  IconSettings,
  IconSitemapFilled,
} from "@tabler/icons-react"
import { type ReactNode, useState } from "react"

import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
  AccountMenuWorkspace,
  AccountMenuWorkspaces,
} from "@/components/ui/app/account-menu"
import {
  NavRail,
  NavRailContent,
  NavRailFooter,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import { MenuItem, MenuItemIcon, MenuSeparator } from "@/components/ui/menu"
import { account } from "./workspace.data"

const icons = {
  Home: <IconHomeFilled />,
  Conversations: <IconMessageCircleFilled />,
  Files: <IconFolderFilled />,
  Flows: <IconSitemapFilled />,
  Apps: <IconAppsFilled />,
  Knowledge: <IconBookFilled />,
  Build: <IconPuzzleFilled />,
} satisfies Record<string, ReactNode>

export type Section = keyof typeof icons

const sections: Section[] = [
  "Home",
  "Conversations",
  "Files",
  "Flows",
  "Apps",
  "Knowledge",
]

const workspaces = ["Northwind", "Acme Studio", "Globex"]

function Action({ icon: Glyph, label }: { icon: Icon; label: string }) {
  return (
    <MenuItem>
      <MenuItemIcon>
        <Glyph />
      </MenuItemIcon>
      {label}
    </MenuItem>
  )
}

function Account() {
  const [workspace, setWorkspace] = useState(workspaces[0])
  return (
    <AccountMenu>
      <AccountMenuTrigger {...account} />
      <AccountMenuContent>
        <AccountMenuHeader {...account} />
        <MenuSeparator />
        <AccountMenuWorkspaces value={workspace} onValueChange={setWorkspace}>
          {workspaces.map((name) => (
            <AccountMenuWorkspace key={name} value={name} label={name} />
          ))}
        </AccountMenuWorkspaces>
        <Action icon={IconPlus} label="Create workspace" />
        <MenuSeparator />
        <Action icon={IconSettings} label="Settings" />
        <Action icon={IconHelp} label="Help" />
        <Action icon={IconLogout} label="Sign out" />
      </AccountMenuContent>
    </AccountMenu>
  )
}

function LogoMark() {
  return (
    <svg viewBox="14 15.5 34 34" aria-hidden="true" className="size-4.25">
      <path
        fill="currentColor"
        d="M47.52 25.24A99.12 99.12 0 0 1 32.72 46.82A3.84 3.84 0 0 1 26.55 46.17A3.84 3.84 0 0 1 26.27 42.91A10.23 10.23 0 0 0 18.38 29.24A3.84 3.84 0 0 1 15.7 27.37A3.84 3.84 0 0 1 18.22 21.7A99.12 99.12 0 0 1 44.31 19.67A3.84 3.84 0 0 1 47.52 25.24Z"
      />
    </svg>
  )
}

type WorkspaceRailProps = {
  section: Section
  onSectionChange: (section: Section) => void
}

export function WorkspaceRail({
  section,
  onSectionChange,
}: WorkspaceRailProps) {
  const item = (name: Section) => (
    <NavRailItem
      key={name}
      icon={icons[name]}
      label={name}
      current={name === section}
      href={`#${name.toLowerCase()}`}
      onClick={(event) => {
        event.preventDefault()
        onSectionChange(name)
      }}
    />
  )
  return (
    <NavRail aria-label="Workspace">
      <NavRailHeader>
        <LogoMark />
        <span className="sr-only">Space UI</span>
      </NavRailHeader>
      <NavRailContent>{sections.map(item)}</NavRailContent>
      <NavRailFooter>
        {item("Build")}
        <Account />
      </NavRailFooter>
    </NavRail>
  )
}
