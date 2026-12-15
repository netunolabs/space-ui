import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export default function SwitchConfirmBeforeOff() {
  const [running, setRunning] = useState(true)
  const [asking, setAsking] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  const answer = (pause: boolean) => {
    if (pause) setRunning(false)
    setAsking(false)
    toggle.current?.focus()
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field>
        <Switch
          ref={toggle}
          checked={running}
          onCheckedChange={(checked) =>
            checked ? setRunning(true) : setAsking(true)
          }
        />
        <FieldLabel>Holiday campaign is running</FieldLabel>
      </Field>
      {asking && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border p-3 text-sm"
        >
          Pause all four ads? They stop delivering right away.
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="destructive"
              onClick={() => answer(true)}
            >
              Pause ads
            </Button>
            <Button size="sm" variant="ghost" onClick={() => answer(false)}>
              Keep running
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
