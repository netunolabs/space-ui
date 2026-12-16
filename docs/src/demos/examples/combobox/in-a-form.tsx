import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxControl,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"

const languages: Record<string, string> = {
  "pt-BR": "Portuguese (Brazil)",
  "en-US": "English (US)",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
}

export default function ComboboxInAForm() {
  const [sent, setSent] = useState("")

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(String(new FormData(event.currentTarget).get("language")))
      }}
      onReset={() => setSent("")}
    >
      <div className="flex flex-col gap-1.5">
        <Combobox
          name="language"
          required
          defaultValue="en-US"
          itemToLabel={(code) => languages[code] ?? code}
        >
          <ComboboxLabel>Reply to comments in</ComboboxLabel>
          <ComboboxControl>
            <ComboboxInput />
            <ComboboxTrigger aria-label="Show languages" />
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxList>
              {Object.entries(languages).map(([code, name]) => (
                <ComboboxItem key={code} value={code}>
                  {name}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </div>
      {sent && <output className="text-sm">language: {sent}</output>}
    </form>
  )
}
