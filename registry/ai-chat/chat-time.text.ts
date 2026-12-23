import { defineText } from "@/components/ui/kit-text"

import {
  formatDay,
  formatDayTime,
  formatDuration,
  formatFullDate,
  formatRelative,
  formatTime,
} from "./chat-format"

/* Every date and duration the chat shows, as functions: an app in another language passes its own formats. */
const chatTimeText = defineText({
  time: formatTime,
  day: formatDay,
  dayTime: formatDayTime,
  fullDate: formatFullDate,
  relative: formatRelative,
  duration: formatDuration,
})

export { chatTimeText }
