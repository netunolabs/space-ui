import { useState } from "react"

import {
  type Reaction,
  ReactionBar,
} from "@/components/ui/ai-chat/reaction-bar"

export default function ReactionBarDemo() {
  const [items, setItems] = useState<Reaction[]>([
    { emoji: "👍", count: 3, mine: true },
    { emoji: "🎉", count: 1 },
  ])

  const toggle = (emoji: string) =>
    setItems((now) =>
      now.map((item) =>
        item.emoji === emoji
          ? {
              emoji,
              count: item.count + (item.mine ? -1 : 1),
              mine: !item.mine,
            }
          : item,
      ),
    )

  return (
    <div className="max-w-sm text-sm">
      <p>The Holiday Kit sold out in two days.</p>
      <ReactionBar items={items} onToggle={toggle} />
    </div>
  )
}
