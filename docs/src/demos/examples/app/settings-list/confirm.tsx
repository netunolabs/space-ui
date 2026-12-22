import { IconBrandGoogleFilled } from "@tabler/icons-react"
import { useState } from "react"

import { SettingsList, SettingsRow } from "@/components/ui/app/settings-list"
import { Button } from "@/components/ui/button"

export default function SettingsListConfirm() {
  const [asking, setAsking] = useState(false)
  const [answered, setAnswered] = useState(false)

  function answer() {
    setAsking(false)
    setAnswered(true)
  }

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
            <Button variant="outline" size="sm" onClick={answer}>
              Yes, unlink
            </Button>
            <Button variant="ghost" size="sm" autoFocus onClick={answer}>
              Cancel
            </Button>
          </div>
        ) : (
          // The focused button left the screen: only then does this one take the focus.
          <Button
            variant="outline"
            size="sm"
            autoFocus={answered}
            onClick={() => setAsking(true)}
          >
            Unlink
          </Button>
        )}
      </SettingsRow>
    </SettingsList>
  )
}
