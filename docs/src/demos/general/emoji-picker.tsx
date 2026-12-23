import { IconMoodPlus } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { EmojiPicker } from "@/components/ui/emoji-picker"

const emojis = [
  { emoji: "👍", name: "Thumbs up" },
  { emoji: "👏", name: "Clapping hands" },
  { emoji: "🎉", name: "Party popper" },
  { emoji: "❤️", name: "Red heart" },
  { emoji: "👀", name: "Eyes" },
  { emoji: "🚀", name: "Rocket" },
  { emoji: "✅", name: "Check mark" },
  { emoji: "🔥", name: "Fire" },
]

export default function EmojiPickerDemo() {
  const [picked, setPicked] = useState("🎉")

  return (
    <div className="grid justify-items-center gap-3 text-sm">
      <EmojiPicker emojis={emojis} columns={4} onSelect={setPicked}>
        <Button variant="outline">
          <IconMoodPlus aria-hidden="true" />
          React to the launch
        </Button>
      </EmojiPicker>
      <p className="text-muted-foreground">You reacted with {picked}</p>
    </div>
  )
}
