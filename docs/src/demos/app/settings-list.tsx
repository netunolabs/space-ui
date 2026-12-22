import {
  IconBrandGoogleFilled,
  IconBrandWindowsFilled,
  IconMail,
} from "@tabler/icons-react"

import { SettingsList, SettingsRow } from "@/components/ui/app/settings-list"
import { Button } from "@/components/ui/button"

export default function SettingsListDemo() {
  return (
    <SettingsList
      aria-label="Linked accounts"
      className="max-w-md bg-background"
    >
      <SettingsRow
        icon={<IconMail />}
        label="Email"
        description="maya@example.com"
      >
        <span className="text-[13px] text-muted-foreground">Always on</span>
      </SettingsRow>
      <SettingsRow
        icon={<IconBrandGoogleFilled />}
        label="Google"
        description="Linked on Nov 12, 2026"
      >
        <Button variant="outline" size="sm" aria-label="Unlink Google">
          Unlink
        </Button>
      </SettingsRow>
      <SettingsRow
        icon={<IconBrandWindowsFilled />}
        label="Microsoft"
        description="Not linked"
      >
        <Button variant="outline" size="sm" aria-label="Link Microsoft">
          Link
        </Button>
      </SettingsRow>
    </SettingsList>
  )
}
