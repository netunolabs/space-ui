import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"

const events = [
  { value: "published", label: "A post is published" },
  { value: "comment", label: "A comment needs a reply" },
  { value: "rejected", label: "An ad is rejected" },
]

export default function CheckboxInAForm() {
  const [saved, setSaved] = useState("")

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSaved(data.getAll("notify").join(", "))
      }}
      onReset={() => setSaved("")}
    >
      <FieldSet>
        <FieldLegend>Email me when</FieldLegend>
        <CheckboxGroup name="notify" required defaultValue={["rejected"]}>
          {events.map((item) => (
            <Field key={item.value}>
              <Checkbox value={item.value} />
              <FieldLabel>{item.label}</FieldLabel>
            </Field>
          ))}
        </CheckboxGroup>
      </FieldSet>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </div>
      {saved && <output className="text-sm">notify: {saved}</output>}
    </form>
  )
}
