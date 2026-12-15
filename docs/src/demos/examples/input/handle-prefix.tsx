import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input, InputGroup } from "@/components/ui/input"

const allowed = /^[a-z0-9._]*$/

export default function InputHandlePrefix() {
  return (
    <Field className="max-w-xs">
      <FieldLabel>Instagram account</FieldLabel>
      <InputGroup>
        <span className="ps-3 text-sm text-muted-foreground">@</span>
        <Input
          className="ps-1"
          defaultValue="lumi.store"
          maxLength={30}
          autoComplete="off"
          spellCheck={false}
          onValueChange={(value, details) => {
            if (!allowed.test(value)) details.cancel()
          }}
        />
      </InputGroup>
      <FieldDescription>
        Lowercase letters, numbers, dots and underscores.
      </FieldDescription>
    </Field>
  )
}
