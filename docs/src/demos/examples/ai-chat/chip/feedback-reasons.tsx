import { useState } from "react"

import { Chip } from "@/components/ui/ai-chat/chip"
import { Button } from "@/components/ui/button"

const reasons = [
  "Off-brand colors",
  "Distorted product",
  "Illegible text",
  "Doesn't feel like the holidays",
]

export default function ChipFeedbackReasons() {
  const [chosen, setChosen] = useState<string[]>([])
  const [sent, setSent] = useState(false)

  const toggle = (reason: string, on: boolean) => {
    setSent(false)
    setChosen((current) =>
      on ? [...current, reason] : current.filter((item) => item !== reason),
    )
  }

  return (
    <fieldset className="grid w-full max-w-md gap-3 text-sm">
      <legend className="mb-2 font-medium">
        What didn't work in the image?
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((reason) => (
          <Chip
            key={reason}
            pressed={chosen.includes(reason)}
            onPressedChange={(on) => toggle(reason, on)}
          >
            {reason}
          </Chip>
        ))}
      </div>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="text-[13px] text-muted-foreground">
          {sent && "Thanks: the next image will take this into account."}
        </p>
        <Button
          size="sm"
          disabled={chosen.length === 0 || sent}
          focusableWhenDisabled
          onClick={() => setSent(true)}
        >
          {sent ? "Sent" : "Send"}
        </Button>
      </div>
    </fieldset>
  )
}
