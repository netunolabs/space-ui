import { IconKeyboard, IconLogout2, IconUser } from "@tabler/icons-react"

import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
} from "@/components/ui/app/account-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTitle,
} from "@/components/ui/app/sidebar"
import { MenuItem, MenuSeparator, MenuShortcut } from "@/components/ui/menu"

const person = { name: "Sam Rivera", email: "sam@example.com" }

export default function AccountMenuSidebarFooter() {
  return (
    <Sidebar className="h-80 overflow-hidden rounded-xl border">
      <SidebarHeader>
        <SidebarTitle>Northwind</SidebarTitle>
      </SidebarHeader>
      <SidebarContent />
      <SidebarFooter>
        <AccountMenu>
          <AccountMenuTrigger variant="row" {...person} />
          <AccountMenuContent side="top" align="start" sideOffset={6}>
            <AccountMenuHeader {...person} />
            <MenuSeparator />
            <MenuItem>
              <IconUser aria-hidden="true" />
              Profile
            </MenuItem>
            <MenuItem>
              <IconKeyboard aria-hidden="true" />
              Keyboard shortcuts
              <MenuShortcut>?</MenuShortcut>
            </MenuItem>
            <MenuSeparator />
            <MenuItem>
              <IconLogout2 aria-hidden="true" />
              Log out
            </MenuItem>
          </AccountMenuContent>
        </AccountMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
