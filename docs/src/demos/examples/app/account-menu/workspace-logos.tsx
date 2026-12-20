import { IconUserPlus } from "@tabler/icons-react"
import { useState } from "react"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
  AccountMenuWorkspace,
  AccountMenuWorkspaces,
} from "@/components/ui/app/account-menu"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

const companies = [
  { id: "northwind", name: "Northwind", hue: "tide", note: "Owner" },
  { id: "globex", name: "Globex", hue: "mars", note: "Admin" },
  { id: "hooli", name: "Hooli", hue: "nebula", note: "Suspended" },
] as const

export default function AccountMenuWorkspaceLogos() {
  const [company, setCompany] = useState("northwind")

  return (
    <AccountMenu>
      <AccountMenuTrigger name="Leo Martins" />
      <AccountMenuContent side="bottom" align="start" sideOffset={6}>
        <AccountMenuHeader name="Leo Martins" email="leo@example.com" />
        <MenuSeparator />
        <AccountMenuWorkspaces
          label="Companies"
          value={company}
          onValueChange={setCompany}
        >
          {companies.map(({ id, name, hue, note }) => (
            <AccountMenuWorkspace
              key={id}
              value={id}
              label={name}
              meta={note}
              disabled={note === "Suspended"}
              avatar={
                <PersonAvatar
                  name={name}
                  initials={1}
                  shape="square"
                  tone="brand"
                  hue={hue}
                />
              }
            />
          ))}
        </AccountMenuWorkspaces>
        <MenuSeparator />
        <MenuItem>
          <IconUserPlus aria-hidden="true" />
          Invite people
        </MenuItem>
      </AccountMenuContent>
    </AccountMenu>
  )
}
