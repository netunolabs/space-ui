import {
  type Icon,
  IconBoxMultiple,
  IconLayoutSidebar,
  IconMessageChatbot,
  IconMoodSmile,
} from "@tabler/icons-react"

import type { Kit } from "~/content/types"

const icons: Record<Kit, Icon> = {
  general: IconBoxMultiple,
  app: IconLayoutSidebar,
  "ai-chat": IconMessageChatbot,
  faces: IconMoodSmile,
}

type KitIconProps = { kit: Kit; className?: string }

export function KitIcon({ kit, className }: KitIconProps) {
  const Glyph = icons[kit]
  return <Glyph aria-hidden="true" className={className} />
}
