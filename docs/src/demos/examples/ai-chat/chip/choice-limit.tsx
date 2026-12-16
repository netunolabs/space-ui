import { IconUsers } from "@tabler/icons-react"
import { useId, useState } from "react"

import { Chip } from "@/components/ui/ai-chat/chip"

const audiences = [
  "Moms aged 25 to 40",
  "Last-minute gifts",
  "Past buyers",
  "Profile followers",
  "Skincare interest",
]

const LIMIT = 2

export default function ChipChoiceLimit() {
  const [chosen, setChosen] = useState(["Past buyers"])
  const [blocked, setBlocked] = useState<string>()
  const labelId = useId()

  return (
    <div className="grid w-full max-w-md gap-2.5 text-sm">
      <p id={labelId} className="font-medium">
        Choose up to {LIMIT} audiences for the A/B test
      </p>
      <ul aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
        {audiences.map((audience) => {
          const on = chosen.includes(audience)
          return (
            <li key={audience}>
              <Chip
                icon={IconUsers}
                pressed={on}
                onClick={(event) => {
                  const full = !on && chosen.length >= LIMIT
                  setBlocked(full ? audience : undefined)
                  if (full) event.preventDefault()
                }}
                onPressedChange={(next) =>
                  setChosen((current) =>
                    next
                      ? [...current, audience]
                      : current.filter((item) => item !== audience),
                  )
                }
              >
                {audience}
              </Chip>
            </li>
          )
        })}
      </ul>
      <p
        aria-live="polite"
        className="min-h-5 text-[13px] text-muted-foreground"
      >
        {blocked
          ? `That's already ${LIMIT}. To choose ${blocked}, unselect one.`
          : `${chosen.length} of ${LIMIT} chosen`}
      </p>
    </div>
  )
}
