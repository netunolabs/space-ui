import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const connectedElsewhere = ["aurorastore", "studio.mars"]

function connectAccount(handle: string) {
  return new Promise<string | null>((resolve) =>
    setTimeout(() => {
      const taken = connectedElsewhere.includes(handle)
      resolve(taken ? `@${handle} is already in another workspace.` : null)
    }, 600),
  )
}

export default function FieldServerError() {
  const [error, setError] = useState("")
  const [connected, setConnected] = useState("")
  const [pending, setPending] = useState(false)
  const latest = useRef(0)

  async function connect(form: HTMLFormElement) {
    const handle = String(new FormData(form).get("handle")).replace(/^@/, "")
    latest.current += 1
    const request = latest.current
    setPending(true)
    const problem = await connectAccount(handle)
    if (request !== latest.current) return
    setPending(false)
    setError(problem ?? "")
    setConnected(problem ? "" : handle)
  }

  function edit() {
    latest.current += 1
    setPending(false)
    setError("")
  }

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!pending) void connect(event.currentTarget)
      }}
    >
      <Field name="handle" invalid={error ? true : undefined}>
        <FieldLabel>Instagram account</FieldLabel>
        <Input required placeholder="@studio.mars" onValueChange={edit} />
        <FieldError match="valueMissing">
          Enter the account’s handle.
        </FieldError>
        {error && <FieldError match>{error}</FieldError>}
      </Field>
      <Button
        type="submit"
        className="self-start"
        disabled={pending}
        focusableWhenDisabled
      >
        Connect
      </Button>
      {connected && (
        <p className="text-sm text-muted-foreground">@{connected} connected.</p>
      )}
    </form>
  )
}
