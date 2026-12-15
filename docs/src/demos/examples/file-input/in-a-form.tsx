import { IconFileTypePdf } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { FileInput, FileInputTrigger } from "@/components/ui/file-input"

export default function FileInputInAForm() {
  const [received, setReceived] = useState("")

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const invoice = new FormData(event.currentTarget).get("invoice")
        if (invoice instanceof File) setReceived(invoice.name)
      }}
      onReset={() => setReceived("")}
    >
      <Field>
        <FieldLabel>Agency invoice</FieldLabel>
        <FileInput name="invoice" accept=".pdf" required>
          {({ value: [invoice] }) => (
            <div className="flex items-center gap-3">
              <FileInputTrigger>
                <IconFileTypePdf />
                {invoice ? "Replace PDF" : "Choose a PDF"}
              </FileInputTrigger>
              <span className="min-w-0 truncate text-sm text-muted-foreground">
                {invoice?.name ?? "No file chosen"}
              </span>
            </div>
          )}
        </FileInput>
        <FieldDescription>
          The invoice for this month, as a PDF.
        </FieldDescription>
        <FieldError match="valueMissing">
          Attach the invoice to send it.
        </FieldError>
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Send to finance</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </div>
      {received && (
        <p className="text-sm text-muted-foreground">Finance got {received}.</p>
      )}
    </form>
  )
}
