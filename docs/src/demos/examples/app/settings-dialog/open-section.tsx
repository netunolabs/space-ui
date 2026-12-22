import { useState } from "react"

import {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogItem,
  SettingsDialogMenu,
  SettingsDialogPanel,
} from "@/components/ui/app/settings-dialog"
import { Button } from "@/components/ui/button"

export default function SettingsDialogOpenSection() {
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState("members")

  const openAt = (next: string) => {
    setSection(next)
    setOpen(true)
  }

  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={() => openAt("members")}>
        Members
      </Button>
      <Button variant="outline" onClick={() => openAt("billing")}>
        Billing
      </Button>
      <SettingsDialog open={open} onOpenChange={(next) => setOpen(next)}>
        <SettingsDialogContent section={section} onSectionChange={setSection}>
          <SettingsDialogMenu title="Northwind">
            <SettingsDialogItem value="members">Members</SettingsDialogItem>
            <SettingsDialogItem value="billing">Billing</SettingsDialogItem>
          </SettingsDialogMenu>
          <SettingsDialogPanel value="members" title="Members">
            <p className="text-sm">Five people work here.</p>
          </SettingsDialogPanel>
          <SettingsDialogPanel value="billing" title="Billing">
            <p className="text-sm">The next invoice is on January 5.</p>
          </SettingsDialogPanel>
        </SettingsDialogContent>
      </SettingsDialog>
    </div>
  )
}
