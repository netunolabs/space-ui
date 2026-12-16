import { IconChevronDown, IconClockExclamation } from "@tabler/icons-react"
import { useId, useState } from "react"

import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { Button } from "@/components/ui/button"

const ads = ["Holiday Kit carousel", "Story with a coupon", "Gifts Reel"]

export default function IconBoxInherit() {
  const [open, setOpen] = useState(false)
  const listId = useId()

  return (
    <div className="grid w-full max-w-md gap-2 text-sm">
      <p className="flex items-start gap-1.5 text-[13px] leading-[18px] text-status-warning-text">
        <IconBox
          icon={IconClockExclamation}
          tone="inherit"
          className="mt-0.5"
        />
        The HOLIDAY10 coupon expires tomorrow at 23:59, and the ads that mention
        it stop with it.
      </p>
      <Button
        size="compact"
        variant="quiet"
        aria-expanded={open}
        aria-controls={listId}
        className="justify-self-start"
        onClick={() => setOpen((current) => !current)}
      >
        <span>View the {ads.length} ads</span>
        <IconBox
          icon={IconChevronDown}
          tone="inherit"
          stroke={2}
          className={open ? "rotate-180" : undefined}
        />
      </Button>
      <ul id={listId} hidden={!open} className="grid gap-1 ps-2.5">
        {ads.map((ad) => (
          <li key={ad}>{ad}</li>
        ))}
      </ul>
    </div>
  )
}
