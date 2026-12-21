import {
  IconHelp,
  IconLogout,
  IconPlus,
  IconSettings,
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
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

const workspaces = [
  { id: "northwind", label: "Northwind" },
  { id: "acme", label: "Acme Studio" },
  { id: "globex", label: "Globex" },
]

export default function AccountMenuDemo() {
  const [workspace, setWorkspace] = useState("northwind")

  return (
    <AccountMenu>
      <AccountMenuTrigger name="Maya Chen" />
      <AccountMenuContent>
        <AccountMenuHeader name="Maya Chen" email="maya@example.com" />
        <MenuSeparator />
        <AccountMenuWorkspaces value={workspace} onValueChange={setWorkspace}>
          {workspaces.map(({ id, label }) => (
            <AccountMenuWorkspace key={id} value={id} label={label} />
          ))}
        </AccountMenuWorkspaces>
        <MenuItem>
          <IconPlus aria-hidden="true" />
          Create workspace
        </MenuItem>
        <MenuSeparator />
        <MenuItem>
          <IconSettings aria-hidden="true" />
          Settings
        </MenuItem>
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
  )
}
