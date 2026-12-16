import { IconPin, IconPinnedFilled } from "@tabler/icons-react"
import { useState } from "react"

import { useAnnouncer } from "@/components/ui/ai-chat/announcer"
import { CopyAction, IconAction } from "@/components/ui/ai-chat/icon-action"
import {
  type Announcement,
  AnnouncementLog,
  LiveAnnouncer,
} from "@/components/ui/ai-chat/live-announcer"

const caption =
  "A good gift is one that cares. The Holiday Kit arrives in 2 days, already in its gift box."

function PinCaption() {
  const [pinned, setPinned] = useState(false)
  const { announce, region } = useAnnouncer()
  return (
    <>
      <IconAction
        label="Pin the caption to the top"
        icon={pinned ? IconPinnedFilled : IconPin}
        pressed={pinned}
        onPressedChange={(next) => {
          setPinned(next)
          announce(
            next
              ? "Caption pinned to the top"
              : "Caption unpinned from the top",
          )
        }}
      />
      {region}
    </>
  )
}

export default function LiveAnnouncerSharedRegion() {
  const [heard, setHeard] = useState<Announcement[]>([])

  return (
    <LiveAnnouncer
      agentName="Community manager"
      status="done"
      reply={caption}
      onAnnounce={(said) => setHeard((all) => [...all, said])}
      className="grid w-full max-w-xl gap-3 rounded-xl bg-background p-4 ring-1 ring-border"
    >
      <div className="grid gap-1 text-sm leading-[22px]">
        <p className="text-muted-foreground">
          Caption for the Holiday Kit carousel:
        </p>
        <blockquote className="border-l-2 border-border pl-3">
          {caption}
        </blockquote>
        <div className="-ml-1 flex gap-0.5">
          <CopyAction
            text={caption}
            label="Copy the caption"
            announcement="Caption copied"
          />
          <PinCaption />
        </div>
      </div>
      <AnnouncementLog
        entries={heard}
        since={heard[0]?.at}
        title="Through the LiveAnnouncer region"
        empty="Copy or pin the caption."
        className="border-t border-border-subtle pt-3"
      />
    </LiveAnnouncer>
  )
}
