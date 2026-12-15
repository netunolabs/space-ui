import { useState } from "react"

import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

export default function FieldFieldSet() {
  const [sameAsAccount, setSameAsAccount] = useState(true)

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <Switch checked={sameAsAccount} onCheckedChange={setSameAsAccount} />
        <FieldLabel>Invoice the account owner</FieldLabel>
      </Field>
      <FieldSet disabled={sameAsAccount}>
        <FieldLegend>Invoice details</FieldLegend>
        <FieldDescription>
          For an agency that pays on behalf of the brand.
        </FieldDescription>
        <FieldGroup>
          <Field name="company">
            <FieldLabel>Company name</FieldLabel>
            <Input placeholder="Mar Studio Ltda." />
          </Field>
          <Field name="tax-id">
            <FieldLabel>CNPJ</FieldLabel>
            <Input inputMode="numeric" placeholder="00.000.000/0000-00" />
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  )
}
