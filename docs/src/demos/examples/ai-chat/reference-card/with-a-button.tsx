import { IconPhoto } from "@tabler/icons-react"
import { useState } from "react"

import { ReferenceCard } from "@/components/ui/ai-chat/reference-card"
import { Button } from "@/components/ui/button"
import { IconTile } from "@/components/ui/icon-tile"

export default function ReferenceCardWithAButton() {
  const [reviewed, setReviewed] = useState(false)

  return (
    <ReferenceCard
      className="w-full max-w-sm"
      media={
        <IconTile hue="nebula" size="md">
          <IconPhoto stroke={1.75} />
        </IconTile>
      }
      title="3 posts for the week of Dec 14"
      detail={reviewed ? "All approved" : "2 approved, 1 waiting"}
      action={
        <Button
          size="compact"
          variant="raised"
          onClick={() => setReviewed((now) => !now)}
        >
          {reviewed ? "Undo" : "Approve"}
        </Button>
      }
    />
  )
}
