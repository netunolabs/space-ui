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
  "Presente bom é o que cuida. O Kit Natal chega em 2 dias, já na caixa de presente."

function PinCaption() {
  const [pinned, setPinned] = useState(false)
  const { announce, region } = useAnnouncer()
  return (
    <>
      <IconAction
        label="Fixar a legenda no topo"
        icon={pinned ? IconPinnedFilled : IconPin}
        pressed={pinned}
        onPressedChange={(next) => {
          setPinned(next)
          announce(next ? "Legenda fixada no topo" : "Legenda solta do topo")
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
          Legenda para o carrossel do Kit Natal:
        </p>
        <blockquote className="border-l-2 border-border pl-3">
          {caption}
        </blockquote>
        <div className="-ml-1 flex gap-0.5">
          <CopyAction
            text={caption}
            label="Copiar a legenda"
            announcement="Legenda copiada"
          />
          <PinCaption />
        </div>
      </div>
      <AnnouncementLog
        entries={heard}
        since={heard[0]?.at}
        title="Pela região do LiveAnnouncer"
        empty="Copie ou fixe a legenda."
        className="border-t border-border-subtle pt-3"
      />
    </LiveAnnouncer>
  )
}
