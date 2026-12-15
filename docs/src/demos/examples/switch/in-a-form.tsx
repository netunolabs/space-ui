import { type SubmitEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export default function SwitchInAForm() {
  const [payload, setPayload] = useState("")

  const exportVideo = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setPayload(JSON.stringify(fields))
  }

  return (
    <form
      onSubmit={exportVideo}
      onReset={() => setPayload("")}
      className="flex w-full max-w-sm flex-col gap-4"
    >
      <Field>
        <Switch name="watermark" value="logo" defaultChecked />
        <FieldLabel>Add the logo watermark</FieldLabel>
      </Field>
      <Field>
        <Switch name="captions" value="burned-in" />
        <FieldLabel>Burn in captions</FieldLabel>
      </Field>
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Export video
        </Button>
        <Button type="reset" size="sm" variant="ghost">
          Reset
        </Button>
      </div>
      {payload && (
        <code className="text-xs text-muted-foreground">{payload}</code>
      )}
    </form>
  )
}
