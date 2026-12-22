import { SettingsList, SettingsRow } from "@/components/ui/app/settings-list"
import { Switch } from "@/components/ui/switch"

export default function SettingsListSwitches() {
  return (
    <SettingsList aria-label="Notifications" className="max-w-md">
      <SettingsRow label="Approvals" description="When a post waits for you.">
        <Switch aria-label="Approvals" defaultChecked />
      </SettingsRow>
      <SettingsRow label="Weekly summary" description="Every Monday morning.">
        <Switch aria-label="Weekly summary" />
      </SettingsRow>
    </SettingsList>
  )
}
