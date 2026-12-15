import { IconLock, IconLockOpen } from "@tabler/icons-react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input"

export default function PasswordInputReadOnlySecret() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Webhook signing secret</FieldLabel>
      <PasswordInput
        readOnly
        autoComplete="off"
        defaultValue="whsec_7Kp2Qm9xLr4Tz8Vn"
      >
        <PasswordInputControl spellCheck={false} className="font-mono" />
        <PasswordInputToggle aria-label="Show signing secret">
          {(state) =>
            state.visible ? (
              <IconLockOpen aria-hidden="true" />
            ) : (
              <IconLock aria-hidden="true" />
            )
          }
        </PasswordInputToggle>
      </PasswordInput>
      <FieldDescription>
        Check it against the signature header of each event we send.
      </FieldDescription>
    </Field>
  )
}
