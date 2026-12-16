import { IconHash, IconLink, IconPencil } from "@tabler/icons-react"
import { useState } from "react"

import { WorkRow, WorkRowLines } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const checks = [
  {
    id: "captions",
    icon: IconPencil,
    verb: "Reviewed",
    object: "6 December captions",
    duration: 5,
    findings: [
      "Two were over 150 characters and were shortened.",
      "One used the word cheap, which the brand guide avoids.",
    ],
  },
  {
    id: "hashtags",
    icon: IconHash,
    verb: "Checked",
    object: "the campaign hashtags",
    duration: 2,
    findings: ["#holidaygift and #lumicosmetics are in every post."],
  },
  {
    id: "links",
    icon: IconLink,
    verb: "Tested",
    object: "4 bio links",
    duration: 3,
    findings: [
      "The Holiday Kit link leads to the right page.",
      "The HOLIDAY10 coupon expired yesterday.",
    ],
  },
]

type OpenRows = Record<string, boolean>

export default function WorkRowExpandAll() {
  const [open, setOpen] = useState<OpenRows>({})
  const allOpen = checks.every((check) => open[check.id])

  const toggleAll = () =>
    setOpen(Object.fromEntries(checks.map((check) => [check.id, !allOpen])))

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <Button size="xs" variant="outline" onClick={toggleAll}>
        {allOpen ? "Collapse all" : "Open all"}
      </Button>
      <div className="grid w-full">
        {checks.map((check) => (
          <WorkRow
            key={check.id}
            icon={check.icon}
            verb={check.verb}
            object={check.object}
            duration={check.duration}
            open={open[check.id] ?? false}
            onOpenChange={(next) =>
              setOpen((current) => ({ ...current, [check.id]: next }))
            }
          >
            <WorkRowLines>
              {check.findings.map((finding) => (
                <p key={finding}>{finding}</p>
              ))}
            </WorkRowLines>
          </WorkRow>
        ))}
      </div>
    </div>
  )
}
