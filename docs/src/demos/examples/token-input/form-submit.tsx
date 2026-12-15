import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  hashtagTrigger,
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
  type TokenInputValue,
} from "@/components/ui/token-input"

const reelTags = hashtagTrigger(["reels", "behindthescenes", "ceramics"])

const reelDraft: TokenInputValue = [
  "How a mug is made, start to finish ",
  { type: "hashtag", value: "behindthescenes", label: "#behindthescenes" },
  " ",
]

export default function TokenInputFormSubmit() {
  const [saved, setSaved] = useState<string | null>(null)

  return (
    <form
      className="flex w-full max-w-md flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(String(new FormData(event.currentTarget).get("caption")))
      }}
    >
      <Field>
        <FieldLabel>Reel caption</FieldLabel>
        <TokenInput
          name="caption"
          required
          submitShortcut="mod+enter"
          defaultValue={reelDraft}
        >
          <TokenInputEditor placeholder="Describe the reel…" />
          <TokenInputSuggestions triggers={[reelTags]} />
        </TokenInput>
        <FieldDescription>
          Enter adds a line. Command or Ctrl + Enter saves.
        </FieldDescription>
      </Field>
      <Button type="submit" size="sm" className="self-start">
        Save caption
      </Button>
      {saved !== null && (
        <output className="rounded-md bg-muted p-2 font-mono text-xs break-all">
          caption={saved}
        </output>
      )}
    </form>
  )
}
