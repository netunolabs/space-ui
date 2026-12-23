import { ChatTime, chatTimeText } from "@/components/ui/ai-chat/chat-time"
import { KitTextProvider, translate } from "@/components/ui/kit-text"

const spanish = [
  translate(chatTimeText, {
    day: (date) =>
      new Intl.DateTimeFormat("es", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(new Date(date)),
  }),
]

export default function KitTextDates() {
  return (
    <ul className="grid gap-1 text-sm">
      <li>
        <ChatTime date="2026-12-14T14:32:00-03:00" format="day" />
      </li>
      <li>
        <KitTextProvider texts={spanish}>
          <ChatTime date="2026-12-14T14:32:00-03:00" format="day" />
        </KitTextProvider>
      </li>
    </ul>
  )
}
