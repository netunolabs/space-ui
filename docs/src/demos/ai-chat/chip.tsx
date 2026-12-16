import { IconCornerDownRight } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Chip } from "@/components/ui/ai-chat/chip"

const suggestions = [
  "Schedule for Friday at 18:00",
  "See the result by audience",
  "Generate 3 variations of the image",
]

export default function ChipDemo() {
  const [sending, setSending] = useState<string | null>(null)

  useEffect(() => {
    if (!sending) return
    const sent = window.setTimeout(() => setSending(null), 1500)
    return () => window.clearTimeout(sent)
  }, [sending])

  return (
    <div className="w-full max-w-lg text-sm">
      <p>
        The Holiday Kit closed the week with 48.2K people reached and a CTR of
        2.4%, above the campaign target.
      </p>
      <ul aria-label="Next steps" className="mt-3 flex flex-wrap gap-1.5">
        {suggestions.map((text) => (
          <li key={text}>
            <Chip
              icon={IconCornerDownRight}
              pending={sending === text}
              disabled={sending !== null && sending !== text}
              focusableWhenDisabled
              onClick={() => {
                if (!sending) setSending(text)
              }}
            >
              {text}
            </Chip>
          </li>
        ))}
      </ul>
    </div>
  )
}
