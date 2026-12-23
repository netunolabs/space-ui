import { IconMoodPlus } from "@tabler/icons-react"
import { useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import {
  type Reaction,
  ReactionBar,
} from "@/components/ui/ai-chat/reaction-bar"
import { EmojiPicker } from "@/components/ui/emoji-picker"

const emojis = [
  { emoji: "👍", name: "Thumbs up" },
  { emoji: "🎉", name: "Party popper" },
  { emoji: "👀", name: "Eyes" },
  { emoji: "🚀", name: "Rocket" },
]

function toggled(items: Reaction[], emoji: string): Reaction[] {
  const found = items.find((item) => item.emoji === emoji)
  if (!found) return [...items, { emoji, count: 1, mine: true }]
  const count = found.count + (found.mine ? -1 : 1)
  return items
    .map((item) => (item === found ? { emoji, count, mine: !item.mine } : item))
    .filter((item) => item.count > 0)
}

export default function ReactionBarWithAPicker() {
  const [items, setItems] = useState<Reaction[]>([{ emoji: "👍", count: 2 }])
  const toggle = (emoji: string) => setItems((now) => toggled(now, emoji))

  return (
    <ReactionBar items={items} onToggle={toggle}>
      <EmojiPicker emojis={emojis} columns={4} onSelect={toggle}>
        <IconAction label="Add a reaction" icon={IconMoodPlus} size="xs" />
      </EmojiPicker>
    </ReactionBar>
  )
}
