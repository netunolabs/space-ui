import { IconEar } from "@tabler/icons-react"
import { useCallback, useState } from "react"

import {
  AnnouncerContext,
  useAnnouncer,
} from "@/components/ui/ai-chat/announcer"
import { Button } from "@/components/ui/button"

const caption =
  "Treat the ones you love to the Lumi Holiday Kit: moisturizer, serum and an exclusive pouch. #holidaygift"

function CopyCaptionButton() {
  const { announce, region } = useAnnouncer()
  const copy = () => {
    void Promise.resolve()
      .then(() => navigator.clipboard.writeText(caption))
      .then(
        () => announce("Caption copied"),
        () => announce("Couldn't copy the caption"),
      )
  }
  return (
    <>
      <Button variant="outline" size="sm" onClick={copy}>
        Copy caption
      </Button>
      {region}
    </>
  )
}

type Spoken = { id: number; text: string }

export default function AnnouncerDemo() {
  const [spoken, setSpoken] = useState<Spoken | null>(null)
  const announce = useCallback(
    (text: string) => setSpoken((last) => ({ id: (last?.id ?? 0) + 1, text })),
    [],
  )

  return (
    <AnnouncerContext.Provider value={announce}>
      <div className="grid w-full max-w-md gap-3 text-sm">
        <p className="rounded-xl border border-border bg-background px-3.5 py-3">
          {caption}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <CopyCaptionButton />
          <p className="flex h-8 min-w-56 flex-1 items-center gap-1.5 rounded-lg bg-surface-recessed px-3 text-[13px]">
            <IconEar
              aria-hidden="true"
              stroke={1.75}
              className="size-4 shrink-0 text-icon"
            />
            <span className="text-muted-foreground">Screen reader:</span>
            <span role="status" aria-live="polite" className="truncate">
              {spoken && <span key={spoken.id}>{spoken.text}</span>}
            </span>
          </p>
        </div>
      </div>
    </AnnouncerContext.Provider>
  )
}
