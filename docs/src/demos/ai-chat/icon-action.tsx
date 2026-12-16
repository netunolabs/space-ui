import { IconRefresh, IconThumbDown, IconThumbUp } from "@tabler/icons-react"
import { useState } from "react"

import { CopyAction, IconAction } from "@/components/ui/ai-chat/icon-action"

const captions = [
  "Treat the ones you love to the Lumi Holiday Kit: moisturizer, serum and an exclusive pouch. #holidaygift",
  "A holiday with real care. The Lumi Holiday Kit is here, with free shipping until December 20. #holidaygift",
  "Three Lumi favorites in one box: the Holiday Kit is the gift everyone will use. #holidaygift",
]

type Rating = "up" | "down" | null

export default function IconActionDemo() {
  const [version, setVersion] = useState(0)
  const [rating, setRating] = useState<Rating>(null)
  const caption = captions[version]

  return (
    <div className="w-full max-w-md">
      <p className="rounded-xl border border-border bg-background px-3.5 py-3 text-sm">
        {caption}
      </p>
      <div className="mt-1 flex items-center gap-0.5">
        <CopyAction
          size="xs"
          text={caption}
          label="Copy caption"
          announcement="Caption copied"
        />
        <IconAction
          size="xs"
          label="Generate another version"
          icon={IconRefresh}
          onClick={() => {
            setVersion((current) => (current + 1) % captions.length)
            setRating(null)
          }}
        />
        <IconAction
          size="xs"
          label="Good caption"
          icon={IconThumbUp}
          pressed={rating === "up"}
          onPressedChange={(on) => setRating(on ? "up" : null)}
        />
        <IconAction
          size="xs"
          label="Bad caption"
          icon={IconThumbDown}
          pressed={rating === "down"}
          onPressedChange={(on) => setRating(on ? "down" : null)}
        />
        <span className="ml-auto text-xs text-faint-foreground tabular-nums">
          Version {version + 1} of {captions.length}
        </span>
      </div>
    </div>
  )
}
