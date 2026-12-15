import { IconInfoCircle } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function PopoverOpenOnHover() {
  return (
    <div className="flex items-start gap-1 rounded-xl border px-4 py-3">
      <div className="grid gap-0.5">
        <span className="text-xs text-muted-foreground">
          Reach, last 7 days
        </span>
        <span className="text-2xl font-semibold tabular-nums">48,210</span>
      </div>
      <Popover openOnHover delay={200} closeDelay={150}>
        <PopoverTrigger
          aria-label="How reach is counted"
          render={<Button variant="ghost" size="icon-sm" />}
        >
          <IconInfoCircle />
        </PopoverTrigger>
        <PopoverContent side="top" className="w-64">
          <PopoverTitle>How reach is counted</PopoverTitle>
          <PopoverDescription>
            Unique accounts that saw a post or an ad at least once. Someone who
            saw three of your posts counts once.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  )
}
