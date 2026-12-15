import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const verifiedDomain = "example.com"

export default function InputValidation() {
  const [domainError, setDomainError] = useState(false)
  const [saved, setSaved] = useState("")

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const url = String(new FormData(event.currentTarget).get("landing"))
        const verified = new URL(url).hostname === verifiedDomain
        setDomainError(!verified)
        setSaved(verified ? url : "")
      }}
    >
      <Field name="landing" invalid={domainError || undefined}>
        <FieldLabel>Landing page</FieldLabel>
        <Input
          type="url"
          required
          placeholder="https://example.com/holiday"
          onValueChange={() => setDomainError(false)}
        />
        <FieldError match="valueMissing">
          Add the page the ad links to.
        </FieldError>
        <FieldError match="typeMismatch">
          Use a full address that starts with https://
        </FieldError>
        {domainError && (
          <FieldError match>
            Only pages on {verifiedDomain} can run in your ads.
          </FieldError>
        )}
      </Field>
      <Button type="submit" className="self-start">
        Save link
      </Button>
      {saved && (
        <p className="text-sm text-muted-foreground">Ads now link to {saved}</p>
      )}
    </form>
  )
}
