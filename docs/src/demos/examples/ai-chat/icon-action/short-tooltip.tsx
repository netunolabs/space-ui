import { IconChevronUp, IconPin } from "@tabler/icons-react"
import { useId, useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"

export default function IconActionShortTooltip() {
  const [pinned, setPinned] = useState(false)
  const [open, setOpen] = useState(true)
  const bodyId = useId()

  return (
    <section
      aria-label="Scheduled post"
      className="w-full max-w-md rounded-xl border border-border text-sm"
    >
      <header className="flex items-center gap-1 py-1.5 pr-1.5 pl-3">
        <h4 className="min-w-0 flex-1 truncate font-medium">
          Holiday Kit carousel
        </h4>
        <IconAction
          label="Pin the post to the top of the conversation"
          tooltip="Pin"
          icon={IconPin}
          pressed={pinned}
          onPressedChange={setPinned}
          pressedStyle="icon"
          iconClassName={pinned ? "fill-current" : undefined}
        />
        <IconAction
          label="Post details"
          tooltip="Details"
          icon={IconChevronUp}
          align="end"
          aria-expanded={open}
          aria-controls={bodyId}
          iconClassName={open ? undefined : "rotate-180"}
          onClick={() => setOpen((current) => !current)}
        />
      </header>
      <div
        id={bodyId}
        hidden={!open}
        className="border-t border-border-subtle px-3 py-2.5 text-muted-foreground"
      >
        Goes out Friday at 18:00 on the @lumicosmetics Instagram, with 5 images
        and the caption approved by Ana.
      </div>
    </section>
  )
}
