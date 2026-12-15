import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"

export default function CheckboxControlled() {
  const [agreed, setAgreed] = useState(false)

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field>
        <Checkbox
          checked={agreed}
          onCheckedChange={(checked) => setAgreed(checked === true)}
        />
        <FieldLabel>I’ve read the ad policies</FieldLabel>
      </Field>
      <Button disabled={!agreed} className="self-start">
        Launch campaign
      </Button>
    </div>
  )
}
