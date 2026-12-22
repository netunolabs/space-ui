import { IconLink, IconUserCircle } from "@tabler/icons-react"

import {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogItem,
  SettingsDialogMenu,
  SettingsDialogPanel,
  SettingsDialogTrigger,
} from "@/components/ui/app/settings-dialog"
import { SettingsList, SettingsRow } from "@/components/ui/app/settings-list"
import { ThemePicker } from "@/components/ui/app/theme-picker"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function SettingsDialogDemo() {
  return (
    <SettingsDialog>
      <SettingsDialogTrigger render={<Button variant="outline" />}>
        My account
      </SettingsDialogTrigger>
      <SettingsDialogContent defaultSection="general">
        <SettingsDialogMenu title="My account">
          <SettingsDialogItem value="general" icon={<IconUserCircle />}>
            General
          </SettingsDialogItem>
          <SettingsDialogItem value="accounts" icon={<IconLink />}>
            Linked accounts
          </SettingsDialogItem>
        </SettingsDialogMenu>
        <SettingsDialogPanel value="general" title="General">
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input defaultValue="Maya Chen" />
          </Field>
          <Field>
            <FieldLabel>Theme</FieldLabel>
            <ThemePicker defaultValue="system" />
          </Field>
        </SettingsDialogPanel>
        <SettingsDialogPanel
          value="accounts"
          title="Linked accounts"
          description="The ways you sign in."
        >
          <SettingsList aria-label="Linked accounts">
            <SettingsRow label="Google" description="maya@example.com">
              <Button variant="outline" size="sm" aria-label="Unlink Google">
                Unlink
              </Button>
            </SettingsRow>
          </SettingsList>
        </SettingsDialogPanel>
      </SettingsDialogContent>
    </SettingsDialog>
  )
}
