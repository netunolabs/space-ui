import { IconBookmark } from "@tabler/icons-react"
import { useState } from "react"

import { useAnnouncer } from "@/components/ui/ai-chat/announcer"
import { IconAction } from "@/components/ui/ai-chat/icon-action"

const ideas = [
  "Behind the scenes of the Holiday Kit packaging",
  "Three gifts under $150",
  "Skincare routine for summer",
]

export default function AnnouncerOwnRegion() {
  const { announce, region } = useAnnouncer()
  const [saved, setSaved] = useState<string[]>([])

  const save = (idea: string, on: boolean) => {
    setSaved((current) =>
      on ? [...current, idea] : current.filter((item) => item !== idea),
    )
    announce(on ? "Idea saved" : "Idea removed from saved")
  }

  return (
    <div className="w-full max-w-md text-sm">
      <ul aria-label="Post ideas" className="grid gap-1">
        {ideas.map((idea) => {
          const on = saved.includes(idea)
          return (
            <li key={idea} className="flex items-center justify-between gap-3">
              {idea}
              <IconAction
                label={`Save the idea: ${idea}`}
                tooltip={on ? "Saved" : "Save"}
                icon={IconBookmark}
                pressed={on}
                onPressedChange={(next) => save(idea, next)}
                iconClassName={on ? "fill-current" : undefined}
              />
            </li>
          )
        })}
      </ul>
      {region}
    </div>
  )
}
