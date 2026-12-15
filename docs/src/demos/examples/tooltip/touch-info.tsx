import { IconInfoCircle } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function TooltipTouchInfo() {
  return (
    <dl className="flex flex-col gap-1 rounded-lg border px-4 py-3">
      <dt className="flex items-center gap-1 text-sm text-muted-foreground">
        Reach
        <Tooltip toggleable>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon-xs" />}
            aria-label="About reach"
          >
            <IconInfoCircle />
          </TooltipTrigger>
          <TooltipContent>
            People who saw the post at least once. Unlike impressions, repeat
            views count once.
          </TooltipContent>
        </Tooltip>
      </dt>
      <dd className="text-2xl font-medium tabular-nums">12,480</dd>
    </dl>
  )
}
