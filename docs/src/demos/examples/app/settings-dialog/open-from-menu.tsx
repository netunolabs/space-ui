import { IconSettings, IconUserCircle } from "@tabler/icons-react"
import { useState } from "react"

import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
} from "@/components/ui/app/account-menu"
import {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogItem,
  SettingsDialogMenu,
  SettingsDialogPanel,
} from "@/components/ui/app/settings-dialog"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"

export default function SettingsDialogOpenFromMenu() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <AccountMenu>
        <AccountMenuTrigger name="Maya Chen" />
        <AccountMenuContent>
          <AccountMenuHeader name="Maya Chen" email="maya@example.com" />
          <MenuSeparator />
          <MenuItem onSelect={() => setOpen(true)}>
            <IconSettings aria-hidden="true" />
            Settings
          </MenuItem>
        </AccountMenuContent>
      </AccountMenu>
      <SettingsDialog open={open} onOpenChange={(next) => setOpen(next)}>
        <SettingsDialogContent defaultSection="profile">
          <SettingsDialogMenu title="Settings">
            <SettingsDialogItem value="profile" icon={<IconUserCircle />}>
              Profile
            </SettingsDialogItem>
          </SettingsDialogMenu>
          <SettingsDialogPanel
            value="profile"
            title="Profile"
            description="What the rest of the team sees."
          >
            <p className="text-sm">Maya Chen, Marketing</p>
          </SettingsDialogPanel>
        </SettingsDialogContent>
      </SettingsDialog>
    </>
  )
}
