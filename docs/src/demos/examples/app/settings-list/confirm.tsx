import { IconBrandGoogleFilled } from "@tabler/icons-react"
import { useState } from "react"

import { SettingsList, SettingsRow } from "@/components/ui/app/settings-list"
import { Button } from "@/components/ui/button"

export default function SettingsListConfirm() {
  const [asking, setAsking] = useState(false)

  return (
    <SettingsList aria-label="Linked accounts" className="max-w-md">
      <SettingsRow
        icon={<IconBrandGoogleFilled />}
        label="Google"
        description={
          asking ? "You won't sign in with Google anymore." : "Linked"
        }
      >
        {asking ? (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAsking(false)}
            >
              Yes, unlink
            </Button>
            <Button
              variant="ghost"
              size="sm"
              autoFocus
              onClick={() => setAsking(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setAsking(true)}>
            Unlink
          </Button>
        )}
      </SettingsRow>
    </SettingsList>
  )
}
