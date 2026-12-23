import { IconChecklist, IconFileText } from "@tabler/icons-react"

import { ReferenceCard } from "@/components/ui/ai-chat/reference-card"
import { StatusLabel } from "@/components/ui/ai-chat/status-label"

const open = () => undefined

export default function ReferenceCardDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <ReferenceCard
        icon={<IconFileText stroke={1.75} />}
        title="Holiday campaign brief"
        detail="Files · updated yesterday"
        onOpen={open}
      />
      <ReferenceCard
        icon={<IconChecklist stroke={1.75} />}
        title="Write the captions for the launch"
        detail="Tasks · Paid media"
        status={<StatusLabel status="live" />}
        onOpen={open}
      />
    </div>
  )
}
