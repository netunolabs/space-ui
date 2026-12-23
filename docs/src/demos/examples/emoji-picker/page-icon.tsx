import { useState } from "react"

import { EmojiPicker } from "@/components/ui/emoji-picker"
import { IconTile } from "@/components/ui/icon-tile"

const icons = [
  { emoji: "📣", name: "Megaphone" },
  { emoji: "🎁", name: "Gift" },
  { emoji: "📦", name: "Package" },
  { emoji: "🎨", name: "Palette" },
  { emoji: "📈", name: "Chart going up" },
  { emoji: "🗓️", name: "Calendar" },
]

export default function EmojiPickerPageIcon() {
  const [icon, setIcon] = useState("🎁")

  return (
    <div className="flex items-center gap-3">
      <EmojiPicker emojis={icons} columns={3} side="bottom" onSelect={setIcon}>
        <button
          type="button"
          aria-label="Change the icon"
          className="cursor-pointer rounded-xl"
        >
          <IconTile hue="saturn" size="lg">
            {icon}
          </IconTile>
        </button>
      </EmojiPicker>
      <p className="text-lg font-medium">Holiday campaign</p>
    </div>
  )
}
