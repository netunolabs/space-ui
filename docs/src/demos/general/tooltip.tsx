import {
  IconCalendarEvent,
  IconMapPin,
  IconMoodSmile,
  IconPhoto,
} from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const tools = [
  { label: "Add media", icon: IconPhoto },
  { label: "Insert emoji", icon: IconMoodSmile },
  { label: "Tag a location", icon: IconMapPin },
  { label: "Schedule", icon: IconCalendarEvent },
]

export default function TooltipToolbar() {
  return (
    <div className="flex gap-1 rounded-lg border bg-background p-1">
      {tools.map(({ label, icon: Icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
            <Icon />
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
