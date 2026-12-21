import {
  IconBell,
  IconFolder,
  IconHome,
  IconLogout,
  IconSettings,
  IconSquarePlus,
} from "@tabler/icons-react"
import { useState } from "react"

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
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

const teams = [
  { id: "acme", label: "Acme Studio" },
  { id: "initech", label: "Initech" },
]

export default function AccountMenuInTheRail() {
  const [teamId, setTeamId] = useState("acme")

  return (
    <NavRail className="h-80 overflow-hidden rounded-xl border border-border pt-3">
      <NavRailContent>
        <NavRailItem icon={<IconHome />} label="Home" current />
        <NavRailItem icon={<IconFolder />} label="Files" />
        <NavRailItem icon={<IconBell />} label="Activity" badge />
      </NavRailContent>
      <NavRailFooter>
        <AccountMenu>
          <AccountMenuTrigger name="Priya Patel" />
          <AccountMenuContent>
            <AccountMenuHeader name="Priya Patel" email="priya@example.com" />
            <MenuSeparator />
            <AccountMenuWorkspaces value={teamId} onValueChange={setTeamId}>
              {teams.map((team) => (
                <AccountMenuWorkspace
                  key={team.id}
                  value={team.id}
                  label={team.label}
                />
              ))}
            </AccountMenuWorkspaces>
            <MenuItem>
              <IconSquarePlus aria-hidden="true" />
              New workspace
            </MenuItem>
            <MenuSeparator />
            <MenuItem>
              <IconSettings aria-hidden="true" />
              Preferences
            </MenuItem>
            <MenuItem variant="destructive">
              <IconLogout aria-hidden="true" />
              Sign out
            </MenuItem>
          </AccountMenuContent>
        </AccountMenu>
      </NavRailFooter>
    </NavRail>
  )
}
